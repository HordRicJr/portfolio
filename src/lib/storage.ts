import { put, del } from "@vercel/blob";
import { mkdir, writeFile, unlink } from "fs/promises";
import path from "path";

function useBlob() {
  return Boolean(process.env.BLOB_READ_WRITE_TOKEN);
}

/**
 * Store a public file. Uses Vercel Blob in production when configured;
 * falls back to local public/uploads for local dev.
 */
export async function storePublicFile(
  key: string,
  data: Buffer,
  contentType: string
): Promise<string> {
  if (useBlob()) {
    const blob = await put(key, data, {
      access: "public",
      contentType,
      addRandomSuffix: false,
      allowOverwrite: true,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });
    return blob.url;
  }

  const relative = key.replace(/^\/+/, "");
  const full = path.join(process.cwd(), "public", "uploads", relative);
  await mkdir(path.dirname(full), { recursive: true });
  await writeFile(full, data);
  return `/uploads/${relative.replace(/\\/g, "/")}?v=${Date.now()}`;
}

export async function removeStoredFile(url: string | null | undefined) {
  if (!url) return;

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
