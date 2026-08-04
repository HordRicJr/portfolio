import { NextResponse } from "next/server";
import { writeFile, mkdir, unlink } from "fs/promises";
import path from "path";
import { asc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { certifications } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

export const runtime = "nodejs";

export async function GET() {
  const db = getDb();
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
      return NextResponse.json({ error: "PDF file required" }, { status: 400 });
    }
    if (file.type !== "application/pdf") {
      return NextResponse.json({ error: "Only PDF allowed" }, { status: 400 });
    }
    if (file.size > 12 * 1024 * 1024) {
      return NextResponse.json({ error: "Max 12MB" }, { status: 400 });
    }

    const buffer = Buffer.from(await file.arrayBuffer());
    const dir = path.join(process.cwd(), "public", "uploads", "certs");
    await mkdir(dir, { recursive: true });
    const safe = `${Date.now()}-${file.name.replace(/[^a-zA-Z0-9._-]/g, "_")}`;
    const filename = safe.toLowerCase().endsWith(".pdf") ? safe : `${safe}.pdf`;
    await writeFile(path.join(dir, filename), buffer);

    const fileUrl = `/uploads/certs/${filename}`;
    const db = getDb();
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
    console.error(err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const db = getDb();
  const [row] = await db
    .select()
    .from(certifications)
    .where(eq(certifications.id, id))
    .limit(1);

  if (!row) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  await db.delete(certifications).where(eq(certifications.id, id));

  if (row.fileUrl.startsWith("/uploads/certs/")) {
    try {
      await unlink(path.join(process.cwd(), "public", row.fileUrl));
    } catch {
      /* file may already be gone */
    }
  }

  return NextResponse.json({ ok: true });
}
