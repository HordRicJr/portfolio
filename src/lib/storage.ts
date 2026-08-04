import { put, del, get } from "@vercel/blob";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

function useBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/** Match the store mode created in Vercel (yours is private). */
function blobAccess(): "public" | "private" {
  return process.env.BLOB_ACCESS === "public" ? "public" : "private";
}

function proxyUrl(key: string) {
  return `/api/files?path=${encodeURIComponent(key.replace(/^\/+/, ""))}`;
}

/**
 * Store a file. Uses Vercel Blob when BLOB_READ_WRITE_TOKEN is set;
 * falls back to local public/uploads for local dev without Blob.
 * Private stores are exposed via /api/files?path=...
 */
export async function storePublicFile(
  key: string,
  data: Buffer,
  contentType: string
): Promise<string> {
  const relative = key.replace(/^\/+/, "");

  if (useBlob()) {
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

  const full = path.join(process.cwd(), "public", "uploads", relative);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
  return `/uploads/${relative.replace(/\\/g, "/")}?v=${Date.now()}`;
}

export async function removeStoredFile(url: string | null | undefined) {
  if (!url) return;

  if (url.startsWith("/api/files")) {
    const u = new URL(url, "http://local");
    const pathname = u.searchParams.get("path");
    if (pathname && useBlob()) {
      try {
        await del(pathname, { token: process.env.BLOB_READ_WRITE_TOKEN });
      } catch {
        /* already gone */
      }
    }
    return;
  }

  if (url.startsWith("http") && useBlob()) {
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

/** Stream a private blob for public CV/cert downloads. */
export async function readStoredFile(pathname: string) {
  if (!useBlob()) return null;
  return get(pathname, {
    access: blobAccess(),
    token: process.env.BLOB_READ_WRITE_TOKEN,
  });
}
