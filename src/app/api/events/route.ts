import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const rows = await db.select().from(events).orderBy(asc(events.startsAt));
  return NextResponse.json(rows);
}

const schema = z.object({
  slug: z.string().min(2),
  titleFr: z.string().min(2),
  titleEn: z.string().min(2),
  descFr: z.string().min(2),
  descEn: z.string().min(2),
  location: z.string().optional(),
  startsAt: z.string().min(4),
  endsAt: z.string().optional(),
  url: z.string().optional(),
  published: z.boolean().optional(),
});

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = schema.parse(await request.json());
    const db = getDb();
    await db.insert(events).values({
      ...data,
      location: data.location ?? null,
      endsAt: data.endsAt ?? null,
      url: data.url ?? null,
      published: data.published ?? true,
      createdAt: new Date().toISOString(),
    });
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: err.flatten() }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await getDb().delete(events).where(eq(events.id, id));
  return NextResponse.json({ ok: true });
}
