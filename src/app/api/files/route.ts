import { NextResponse } from "next/server";
import { readStoredFile } from "@/lib/storage";

export const runtime = "nodejs";

/**
 * Public download proxy for private Vercel Blob files (CV / certs).
 */
export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const pathname = searchParams.get("path");

  if (!pathname || pathname.includes("..")) {
    return NextResponse.json({ error: "Invalid path" }, { status: 400 });
  }

  try {
    const result = await readStoredFile(pathname);
    if (!result || result.statusCode !== 200 || !result.stream) {
      return NextResponse.json({ error: "Not found" }, { status: 404 });
    }

    const filename = pathname.split("/").pop() || "file.pdf";
    return new NextResponse(result.stream, {
      headers: {
        "Content-Type": result.blob.contentType || "application/pdf",
        "Content-Disposition": `inline; filename="${filename}"`,
        "Cache-Control": "public, max-age=3600",
        "X-Content-Type-Options": "nosniff",
      },
    });
  } catch (err) {
    console.error("File proxy failed:", err);
    return NextResponse.json({ error: "Read failed" }, { status: 500 });
  }
}
