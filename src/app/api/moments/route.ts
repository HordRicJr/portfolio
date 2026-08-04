import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { readyDb } from "@/lib/db";
import { moments } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { removeStoredFile, storePublicFile } from "@/lib/storage";
import {
  certContentType,
  certFilename,
  isImageFile,
} from "@/lib/certMedia";

export const runtime = "nodejs";

export async function GET(request: Request) {
  const { searchParams } = new URL(request.url);
  const all = searchParams.get("all") === "1";
  const db = await readyDb();
  const rows = await db
    .select()
    .from(moments)
    .orderBy(asc(moments.sortOrder), desc(moments.id));

  if (all && (await isAdminAuthenticated())) {
    return NextResponse.json(rows);
  }
  return NextResponse.json(rows.filter((r) => r.published));
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    const titleFr = String(form.get("titleFr") || "").trim();
    const titleEn = String(form.get("titleEn") || "").trim();
    const captionFr = String(form.get("captionFr") || "").trim();
    const captionEn = String(form.get("captionEn") || "").trim();
    const location = String(form.get("location") || "").trim() || null;
    const takenAt = String(form.get("takenAt") || "").trim() || null;

    if (!titleFr || !titleEn) {
      return NextResponse.json(
        { error: "titleFr and titleEn required" },
        { status: 400 }
      );
    }
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "Image required" }, { status: 400 });
    }
    if (!isImageFile(file)) {
      return NextResponse.json(
        { error: "Only JPG, PNG, WEBP or GIF allowed" },
        { status: 400 }
      );
    }
    if (file.size > 12 * 1024 * 1024) {
      return NextResponse.json({ error: "Max 12MB" }, { status: 400 });
    }

    const contentType = certContentType(file);
    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = certFilename(file.name, contentType);
    const imageUrl = await storePublicFile(
      `moments/${filename}`,
      buffer,
      contentType
    );

    const db = await readyDb();
    await db.insert(moments).values({
      titleFr,
      titleEn,
      captionFr,
      captionEn,
      imageUrl,
      location,
      takenAt,
      sortOrder: 0,
      published: true,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, url: imageUrl }, { status: 201 });
  } catch (err) {
    console.error("Moment upload failed:", err);
    return NextResponse.json(
      {
        error: "Upload failed",
        detail: err instanceof Error ? err.message : "unknown",
      },
      { status: 500 }
    );
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const db = await readyDb();
  const [row] = await db
    .select()
    .from(moments)
    .where(eq(moments.id, id))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.delete(moments).where(eq(moments.id, id));
  await removeStoredFile(row.imageUrl);

  return NextResponse.json({ ok: true });
}
