import { NextResponse } from "next/server";
import { asc, desc, eq } from "drizzle-orm";
import { z } from "zod";
import { readyDb } from "@/lib/db";
import { moments } from "@/lib/db/schema";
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
  captionFr: z.string().trim().optional(),
  captionEn: z.string().trim().optional(),
  location: optionalText,
  takenAt: optionalText,
  published: z
    .enum(["true", "false"])
    .transform((value) => value === "true")
    .optional(),
  sortOrder: z.coerce.number().int().optional(),
});
const patchSchema = schema.partial().extend({ id: z.coerce.number().int().positive() });

const unauthorized = () => NextResponse.json({ error: "Unauthorized" }, { status: 401 });
const invalid = () => NextResponse.json({ error: "Le titre est obligatoire." }, { status: 400 });

function failed(err: unknown) {
  if (err instanceof UploadError) return NextResponse.json({ error: err.message }, { status: 400 });
  console.error("[moments] could not be saved", err);
  return NextResponse.json({ error: "Server error" }, { status: 500 });
}

/** What the public site shows. */
export async function GET() {
  const db = await readyDb();
  const rows = await db
    .select()
    .from(moments)
    .where(eq(moments.published, true))
    .orderBy(asc(moments.sortOrder), desc(moments.id));
  return NextResponse.json(rows);
}

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  try {
    const { file, ...fields } = Object.fromEntries(await request.formData());
    const parsed = schema.safeParse(fields);
    if (!parsed.success) return invalid();
    const imageUrl = await storeUpload(file, "moments");
    const db = await readyDb();
    await db.insert(moments).values({ ...parsed.data, imageUrl, createdAt: new Date().toISOString() });
    refreshSite();
    return NextResponse.json({ ok: true, url: imageUrl }, { status: 201 });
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
    const [row] = await db.select().from(moments).where(eq(moments.id, id)).limit(1);
    if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
    const imageUrl = file ? await storeUpload(file, "moments") : row.imageUrl;
    await db.update(moments).set({ ...changes, imageUrl }).where(eq(moments.id, id));
    if (imageUrl !== row.imageUrl) await removeStoredFile(row.imageUrl);
    refreshSite();
    return NextResponse.json({ ok: true, url: imageUrl });
  } catch (err) {
    return failed(err);
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) return unauthorized();
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const db = await readyDb();
  const [row] = await db.delete(moments).where(eq(moments.id, id)).returning();
  if (!row) return NextResponse.json({ error: "Not found" }, { status: 404 });
  await removeStoredFile(row.imageUrl);
  refreshSite();
  return NextResponse.json({ ok: true });
}
