import { NextResponse } from "next/server";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { profile } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

export const runtime = "nodejs";

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const form = await request.formData();
    const file = form.get("file");
    const langRaw = String(form.get("lang") || "fr").toLowerCase();
    const lang = langRaw === "en" ? "en" : "fr";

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
    const dir = path.join(process.cwd(), "public", "uploads");
    await mkdir(dir, { recursive: true });
    const filename = lang === "en" ? "cv-assoun-en.pdf" : "cv-assoun-fr.pdf";
    await writeFile(path.join(dir, filename), buffer);

    const publicUrl = `/uploads/${filename}?v=${Date.now()}`;
    const db = getDb();
    const [existing] = await db.select().from(profile).limit(1);
    if (!existing) {
      return NextResponse.json({ error: "Profile missing" }, { status: 404 });
    }

    const patch =
      lang === "en"
        ? { cvPdfUrlEn: publicUrl, updatedAt: new Date().toISOString() }
        : {
            cvPdfUrlFr: publicUrl,
            cvPdfUrl: publicUrl,
            updatedAt: new Date().toISOString(),
          };

    await db.update(profile).set(patch).where(eq(profile.id, existing.id));

    return NextResponse.json({ ok: true, url: publicUrl, lang });
  } catch (err) {
    console.error(err);
    return NextResponse.json({ error: "Upload failed" }, { status: 500 });
  }
}
