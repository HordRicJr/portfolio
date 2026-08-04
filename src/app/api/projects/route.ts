import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { projects } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const rows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
  return NextResponse.json(rows);
}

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
  dateLabel: z.string().optional(),
  github: z.string().optional(),
  live: z.string().optional(),
  image: z.string().optional(),
  featured: z.boolean().optional(),
  sortOrder: z.number().optional(),
});

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = upsertSchema.parse(await request.json());
    const db = getDb();
    await db.insert(projects).values({
      ...data,
      technologies: JSON.stringify(data.technologies),
      dateLabel: data.dateLabel ?? null,
      github: data.github ?? null,
      live: data.live ?? null,
      image: data.image ?? null,
      featured: data.featured ?? false,
      isPrivate: false,
      sortOrder: data.sortOrder ?? 99,
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await request.json();
  const id = Number(body.id);
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });

  const { id: _id, technologies, ...rest } = body;
  const db = getDb();
  await db
    .update(projects)
    .set({
      ...rest,
      ...(technologies ? { technologies: JSON.stringify(technologies) } : {}),
    })
    .where(eq(projects.id, id));
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const db = getDb();
  await db.delete(projects).where(eq(projects.id, id));
  return NextResponse.json({ ok: true });
}
