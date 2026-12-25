import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { readyDb } from "@/lib/db";
import { certifications } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { refreshSite } from "@/lib/revalidate";
import { removeStoredFile } from "@/lib/storage";
import { UploadError, storeUpload } from "@/lib/uploads";

export const runtime = "nodejs";

const optionalText = z
  .string()
  .trim()
  .transform((text) => text || null)
  .optional();

const schema = z.object({
  titleFr: z.string().trim().min(1),
  titleEn: z.string().trim().min(1),
  issuer: optionalText,
  year: optionalText,
  sortOrder: z.coerce.number().int().optional(),
});
const patchSchema = schema.partial().extend({ id: z.coerce.number().int().positive() });

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const invalid = () => NextResponse.json({ error: "Le titre est obligatoire." }, { status: 400 });

function failed(err: unknown) {
  if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
  console.error("[certifications] could not be saved", err);
  return NextResponse.json({ error: "Server error" }, { status: 500 });
}

export async function GET() {
  const db = await readyDb();
  const rows = await db
    .select()
    .from(certifications)
    .orderBy(asc(certifications.sortOrder), asc(certifications.id));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  try {
    const { file, ...fields } = Object.fromEntries(await request.formData());
    const parsed = schema.safeParse(fields);
    if (!parsed.success) return invalid();
    const fileUrl = await storeUpload(file, "certs");
    const db = await readyDb();
    await db.insert(certifications).values({ ...parsed.data, fileUrl, createdAt: new Date().toISOString() });
    refreshSite();
    return NextResponse.json({ ok: true, url: fileUrl }, { status: 201 });
  } catch (err) {
    return failed(err);
  }
}

/** Changes the fields that are sent; without a file, the current one stays. */
export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  try {
    const { file, ...fields } = Object.fromEntries(await request.formData());
    const parsed = patchSchema.safeParse(fields);
    if (!parsed.success) return invalid();
    const { id, ...changes } = parsed.data;
    const db = await readyDb();
    const [row] = await db.select().from(certifications).where(eq(certifications.id, id)).limit(1);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const fileUrl = file ? await storeUpload(file, "certs") : row.fileUrl;
    await db.update(certifications).set({ ...changes, fileUrl }).where(eq(certifications.id, id));
    if (fileUrl !== row.fileUrl) await removeStoredFile(row.fileUrl);
    refreshSite();
    return NextResponse.json({ ok: true, url: fileUrl });
  } catch (err) {
    return failed(err);
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const db = await readyDb();
  const [row] = await db.delete(certifications).where(eq(certifications.id, id)).returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await removeStoredFile(row.fileUrl);
  refreshSite();
  return NextResponse.json({ ok: true });
}
