import { unstable_cache } from "next/cache";
import { NextResponse } from "next/server";
import { pdfCover } from "@/lib/pdfCover";
import { readStoredFile } from "@/lib/storage";

export const runtime = "nodejs";

const NOT_FOUND = "File not found";

/** Reading a scan takes seconds, and an upload never reuses a name: each picture is drawn once. */
const drawCover = unstable_cache(
  async (pathname: string) => {
    const file = await readStoredFile(pathname);
    // Thrown, not returned: a missing file must not be remembered.
    if (!file) throw new Error(NOT_FOUND);
    const image = await pdfCover(new Uint8Array(await new Response(file.body).arrayBuffer()));
    return image.toString("base64");
  },
  ["pdf-cover"],
);

/** Picture of the first sheet of a certificate, so that phones need no PDF reader to show it. */
export async function GET(request: Request) {
  const pathname = new URL(request.url).searchParams.get("path");
  if (!pathname || pathname.includes("..") || !/^certs\/.+\.pdf$/i.test(pathname)) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }
  try {
    return new NextResponse(new Uint8Array(Buffer.from(await drawCover(pathname), "base64")), {
      headers: {
        "Content-Type": "image/webp",
        "Cache-Control": "public, max-age=86400, s-maxage=31536000",
      },
    });
  } catch (err) {
    if (err instanceof Error && err.message === NOT_FOUND) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }
    console.error("PDF cover failed:", err);
    return NextResponse.json({ error: "Cover failed" }, { status: 500 });
  }
}
