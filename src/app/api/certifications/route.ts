import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { readyDb } from "@/lib/db";
import { certifications } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { removeStoredFile, storePublicFile } from "@/lib/storage";
import {
  certContentType,
  certFilename,
  isAllowedCertFile,
} from "@/lib/certMedia";

export const runtime = "nodejs";

export async function GET() {
  const db = await readyDb();
  const rows = await db
    .select()
    .from(certifications)
    .orderBy(asc(certifications.sortOrder), asc(certifications.id));
  return NextResponse.json(rows);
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
    const issuer = String(form.get("issuer") || "").trim() || null;
    const year = String(form.get("year") || "").trim() || null;

    if (!titleFr || !titleEn) {
      return NextResponse.json(
        { error: "titleFr and titleEn required" },
        { status: 400 }
      );
    }
    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "PDF or image file required" },
        { status: 400 }
      );
    }
    if (!isAllowedCertFile(file)) {
      return NextResponse.json(
        { error: "Only PDF, JPG, PNG, WEBP or GIF allowed" },
        { status: 400 }
      );
    }
    if (file.size > 12 * 1024 * 1024) {
      return NextResponse.json({ error: "Max 12MB" }, { status: 400 });
    }

    const contentType = certContentType(file);
    const buffer = Buffer.from(await file.arrayBuffer());
    const filename = certFilename(file.name, contentType);
    const fileUrl = await storePublicFile(
      `certs/${filename}`,
      buffer,
      contentType
    );

    const db = await readyDb();
    await db.insert(certifications).values({
      titleFr,
      titleEn,
      issuer,
      year,
      fileUrl,
      sortOrder: 0,
      createdAt: new Date().toISOString(),
    });

    return NextResponse.json({ ok: true, url: fileUrl }, { status: 201 });
  } catch (err) {
    console.error("Cert upload failed:", err);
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
    .from(certifications)
    .where(eq(certifications.id, id))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.delete(certifications).where(eq(certifications.id, id));
  await removeStoredFile(row.fileUrl);

  return NextResponse.json({ ok: true });
}
