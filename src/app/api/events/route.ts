import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { readyDb } from "@/lib/db";
import { events } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { refreshSite } from "@/lib/revalidate";

export async function GET() {
  const db = await readyDb();
  const rows = await db.select().from(events).orderBy(asc(events.startsAt));
  return NextResponse.json(rows);
}

/** An empty field clears the value. */
const optionalText = z
  .string()
  .trim()
  .transform((text) => text || null)
  .optional();

const schema = z.object({
  slug: z.string().min(2),
  titleFr: z.string().min(2),
  titleEn: z.string().min(2),
  descFr: z.string().min(2),
  descEn: z.string().min(2),
  location: optionalText,
  startsAt: z.string().min(4),
  endsAt: optionalText,
  url: optionalText,
  published: z.boolean().optional(),
});

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = schema.parse(await request.json());
    const db = await readyDb();
    await db.insert(events).values({
      ...data,
      location: data.location ?? null,
      endsAt: data.endsAt ?? null,
      url: data.url ?? null,
      published: data.published ?? true,
      createdAt: new Date().toISOString(),
    });
    refreshSite();
    return NextResponse.json({ ok: true }, { status: 201 });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: z.flattenError(err) }, { status: 400 });
    }
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}

const patchSchema = schema.partial().extend({ id: z.number().int().positive() });

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = patchSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: z.flattenError(parsed.error) }, { status: 400 });
  }
  const { id, ...changes } = parsed.data;
  const db = await readyDb();
  await db.update(events).set(changes).where(eq(events.id, id));
  refreshSite();
  return NextResponse.json({ ok: true });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  await (await readyDb()).delete(events).where(eq(events.id, id));
  refreshSite();
  return NextResponse.json({ ok: true });
}
