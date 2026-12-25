import { put, del, get } from "@vercel/blob";
import { mkdir, readFile, unlink, writeFile } from "fs/promises";
import path from "path";
import { certContentType } from "./certMedia";

function hasBlobStore() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Match the store mode created in Vercel (yours is private). */
function blobAccess(): "public" | "private" {
  return process.env.BLOB_ACCESS === "public" ? "public" : "private";
}

function proxyUrl(key: string) {
  return `/api/files?path=${encodeURIComponent(key.replace(/^\/+/, ""))}`;
}

const localFile = (relative: string) => path.join(process.cwd(), "public", "uploads", relative);

/**
 * Store a file. Uses Vercel Blob when BLOB_READ_WRITE_TOKEN is set;
 * falls back to local public/uploads for local dev without Blob.
 * Private stores and local files are exposed via /api/files?path=...
 */
export async function storePublicFile(
  key: string,
  data: Buffer,
  contentType: string
): Promise<string> {
  const relative = key.replace(/^\/+/, "");

  if (hasBlobStore()) {
    const access = blobAccess();
    const blob = await put(relative, data, {
      access,
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    if (access === "private") return proxyUrl(relative);
    return blob.url;
  }

  const full = localFile(relative);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
  // Next only serves the public files it found when it started, so these go through the proxy too.
  return proxyUrl(relative);
}

export async function removeStoredFile(url: string | null | undefined) {
  if (!url) return;

  if (url.startsWith("/api/files")) {
    const u = new URL(url, "http://local");
    const pathname = u.searchParams.get("path");
    if (pathname && !pathname.includes("..")) {
      try {
        if (hasBlobStore()) await del(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
        else await unlink(localFile(pathname));
      } catch {
        /* already gone */
      }
    }
    return;
  }

  if (url.startsWith("http") && hasBlobStore()) {
    try {
      await del(url, { token: process.env.BLOB_READ_WRITE_TOKEN });
    } catch {
      /* already gone */
    }
    return;
  }

  if (url.startsWith("/uploads/")) {
    const clean = url.split("?")[0];
    try {
      await unlink(path.join(process.cwd(), "public", clean));
    } catch {
      /* already gone */
    }
  }
}

/** A file of the store, for the public proxy. The caller checks the path. */
export async function readStoredFile(pathname: string): Promise<{ body: BodyInit; contentType: string } | null> {
  if (!hasBlobStore()) {
    const data = await readFile(localFile(pathname)).catch(() => null);
    return data && { body: new Uint8Array(data), contentType: certContentType(new File([], pathname)) };
  }
  const result = await get(pathname, {
    access: blobAccess(),
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
  if (!result || result.statusCode !== 200 || !result.stream) return null;
  return { body: result.stream, contentType: result.blob.contentType || "application/pdf" };
}
