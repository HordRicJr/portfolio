import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { readyDb } from "@/lib/db";
import { profile } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { refreshSite } from "@/lib/revalidate";
import { storePublicFile } from "@/lib/storage";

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
    const filename = lang === "en" ? "cv-assoun-en.pdf" : "cv-assoun-fr.pdf";
    const publicUrl = await storePublicFile(
      filename,
      buffer,
      "application/pdf"
    );

    const db = await readyDb();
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
    refreshSite();

    return NextResponse.json({ ok: true, url: publicUrl, lang });
  } catch (err) {
    console.error("CV upload failed:", err);
    return NextResponse.json(
      {
        error: "Upload failed",
        detail: err instanceof Error ? err.message : "unknown",
      },
      { status: 500 }
    );
  }
}
