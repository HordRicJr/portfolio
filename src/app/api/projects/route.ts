import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { readyDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { refreshSite } from "@/lib/revalidate";

export async function GET() {
  const db = await readyDb();
  const rows = await db
    .select()
    .from(projects)
    .where(eq(projects.isPrivate, false))
    .orderBy(asc(projects.sortOrder));
  return NextResponse.json(rows);
}

/** An empty field clears the value. */
const optionalText = z
  .string()
  .trim()
  .transform((text) => text || null)
  .optional();

const upsertSchema = z.object({
  slug: z.string().min(2),
  title: z.string().min(2),
  shortFr: z.string().min(2),
  shortEn: z.string().min(2),
  longFr: z.string().min(2),
  longEn: z.string().min(2),
  chapter: z.enum(["africa", "aviation", "art", "tech"]),
  technologies: z.array(z.string()).default([]),
  category: z.string().min(2),
  dateLabel: optionalText,
  github: optionalText,
  live: optionalText,
  image: optionalText,
  featured: z.boolean().optional(),
  isPrivate: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

// .partial() keeps the default of `technologies`, which would wipe the stack on every edit.
const patchSchema = upsertSchema
  .extend({ technologies: z.array(z.string()) })
  .partial()
  .extend({ id: z.number().int().positive() });

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = upsertSchema.parse(await request.json());
    const db = await readyDb();
    await db.insert(projects).values({
      ...data,
      technologies: JSON.stringify(data.technologies),
      dateLabel: data.dateLabel ?? null,
      github: data.github ?? null,
      live: data.live ?? null,
      image: data.image ?? null,
      featured: data.featured ?? false,
      isPrivate: data.isPrivate ?? false,
      sortOrder: data.sortOrder ?? 99,
      createdAt: new Date().toISOString(),
    });
    refreshSite();
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: z.flattenError(err) }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: z.flattenError(parsed.error) }, { status: 400 });
  }
  const { id, technologies, ...rest } = parsed.data;
  const db = await readyDb();
  await db
    .update(projects)
    .set({
      ...rest,
      ...(technologies ? { technologies: JSON.stringify(technologies) } : {}),
    })
    .where(eq(projects.id, id));
  refreshSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const db = await readyDb();
  await db.delete(projects).where(eq(projects.id, id));
  refreshSite();
  return NextResponse.json({ ok: true });
}
