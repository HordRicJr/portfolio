import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { getDb } from "@/lib/db";
import { appointmentSlots } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";

export async function GET() {
  const db = getDb();
  const rows = await db
    .select()
    .from(appointmentSlots)
    .where(eq(appointmentSlots.available, true))
    .orderBy(asc(appointmentSlots.startsAt));
  return NextResponse.json(rows);
}

const schema = z.object({
  startsAt: z.string().min(4),
  endsAt: z.string().min(4),
  timezone: z.string().optional(),
});

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const data = schema.parse(await request.json());
    await getDb()
      .insert(appointmentSlots)
      .values({
        startsAt: data.startsAt,
        endsAt: data.endsAt,
        timezone: data.timezone ?? "Africa/Lome",
        available: true,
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
  await getDb().delete(appointmentSlots).where(eq(appointmentSlots.id, id));
  return NextResponse.json({ ok: true });
}
