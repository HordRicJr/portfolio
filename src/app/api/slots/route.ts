import { NextResponse } from "next/server";
import { asc, eq } from "drizzle-orm";
import { z } from "zod";
import { readyDb } from "@/lib/db";
import { appointmentSlots, bookings } from "@/lib/db/schema";
import { isAdminAuthenticated } from "@/lib/auth";
import { slotStart } from "@/lib/booking";

export async function GET() {
  const db = await readyDb();
  const rows = await db
    .select()
    .from(appointmentSlots)
    .where(eq(appointmentSlots.available, true))
    .orderBy(asc(appointmentSlots.startsAt));
  return NextResponse.json(rows);
}

const DAY = 24 * 60 * 60 * 1000;

/** An absence, over one or several days. Without times, the whole days are closed. */
const absenceSchema = z
  .object({
    firstDay: z.iso.date(),
    lastDay: z.iso.date(),
    from: z.iso.time({ precision: -1 }).optional(),
    to: z.iso.time({ precision: -1 }).optional(),
  })
  .refine((a) => a.lastDay >= a.firstDay && Date.parse(a.lastDay) - Date.parse(a.firstDay) < 92 * DAY)
  .refine((a) => (a.from && a.to ? a.to > a.from : !a.from && !a.to));

export async function POST(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = absenceSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) {
    return NextResponse.json({ error: "La fin doit venir après le début, trois mois au plus." }, { status: 400 });
  }
  const { firstDay, lastDay, from = "00:00", to } = parsed.data;
  const createdAt = new Date().toISOString();
  const rows: (typeof appointmentSlots.$inferInsert)[] = [];
  // One row a day: the public form looks slots up day by day.
  for (let day = Date.parse(firstDay); day <= Date.parse(lastDay); day += DAY) {
    const date = new Date(day).toISOString().slice(0, 10);
    rows.push({
      startsAt: slotStart(date, from).toISOString(),
      endsAt: (to ? slotStart(date, to) : new Date(day + DAY)).toISOString(),
      timezone: "Africa/Lome",
      available: false,
      createdAt,
    });
  }
  await (await readyDb()).insert(appointmentSlots).values(rows);
  return NextResponse.json({ ok: true }, { status: 201 });
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const id = Number(new URL(request.url).searchParams.get("id"));
  if (!id) return NextResponse.json({ error: "id required" }, { status: 400 });
  const db = await readyDb();
  // A booking references its slot, so it has to go first.
  await db.transaction(async (tx) => {
    await tx.delete(bookings).where(eq(bookings.slotId, id));
    await tx.delete(appointmentSlots).where(eq(appointmentSlots.id, id));
  });
  return NextResponse.json({ ok: true });
}
