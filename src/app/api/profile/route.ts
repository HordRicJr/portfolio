import { NextResponse } from "next/server";
import { eq } from "drizzle-orm";
import { z } from "zod";
import { readyDb } from "@/lib/db";
import { profile } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { refreshSite } from "@/lib/revalidate";

export async function GET() {
  const db = await readyDb();
  const [row] = await db.select().from(profile).limit(1);
  return NextResponse.json(row ?? null);
}

const schema = z.object({
  fullName: z.string().min(2).optional(),
  headlineFr: z.string().min(2).optional(),
  headlineEn: z.string().min(2).optional(),
  bioFr: z.string().min(2).optional(),
  bioEn: z.string().min(2).optional(),
  objectivesFr: z.string().min(2).optional(),
  objectivesEn: z.string().min(2).optional(),
  email: z.string().email().optional(),
  phone: z.string().optional(),
  location: z.string().optional(),
  linkedin: z.string().optional(),
  github: z.string().optional(),
  msaProfile: z.string().optional(),
  msaTitle: z.string().optional(),
  photoUrl: z.string().optional(),
  cvFr: z.string().optional(),
  cvEn: z.string().optional(),
  cvPdfUrl: z.string().nullable().optional(),
  cvPdfUrlFr: z.string().nullable().optional(),
  cvPdfUrlEn: z.string().nullable().optional(),
});

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = schema.parse(await request.json());
    const db = await readyDb();
    const [existing] = await db.select().from(profile).limit(1);
    if (!existing) {
      return NextResponse.json({ error: "Profile missing, run seed" }, { status: 404 });
    }
    await db
      .update(profile)
      .set({ ...data, updatedAt: new Date().toISOString() })
      .where(eq(profile.id, existing.id));
    refreshSite();
    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: z.flattenError(err) }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
