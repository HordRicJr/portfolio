import { NextResponse } from "next/server";
import { and, eq, gte, lt } from "drizzle-orm";
import { z } from "zod";
import {
  BOOKING_TIMES,
  SLOT_MINUTES,
  firstBookableDay,
  overlaps,
  slotStart,
  takenTimes,
  type BookingError,
} from "@/lib/booking";
import { isAdminAuthenticated } from "@/lib/auth";
import { bookingReference } from "@/lib/boardingPass";
import { readyDb } from "@/lib/db";
import { appointmentSlots, bookings } from "@/lib/db/schema";
import { sendBookingNotification } from "@/lib/mail";
import { clientIp, createRateLimiter } from "@/lib/rateLimit";

const day = z.iso.date();

const bodySchema = z.object({
  date: day,
  time: z.enum(BOOKING_TIMES as [string, ...string[]]),
  name: z.string().trim().min(2).max(120),
  email: z.email().max(200),
  topic: z.string().trim().max(200).optional(),
  message: z.string().trim().min(10).max(2000),
  locale: z.enum(["fr", "en"]).default("fr"),
  /** Hidden from people; only bots fill it in. */
  website: z.string().optional(),
});

const HOUR = 60 * 60 * 1000;
const isEmailLimited = createRateLimiter(5, HOUR);
/** Higher: a campus or a mobile network can share one address between many people. */
const isConnectionLimited = createRateLimiter(20, HOUR);

const fail = (error: BookingError, status: number) => NextResponse.json({ error }, { status });

/** Appointments and absences of that day. */
function bookedOn(date: string) {
  const next = new Date(slotStart(date, "00:00").getTime() + 24 * 60 * 60 * 1000);
  return and(
    eq(appointmentSlots.available, false),
    gte(appointmentSlots.startsAt, date),
    lt(appointmentSlots.startsAt, next.toISOString().slice(0, 10))
  );
}

/** Only tells which times are taken, never by whom. */
export async function GET(request: Request) {
  const date = day.safeParse(new URL(request.url).searchParams.get("date"));
  if (!date.success) return fail("invalid", 400);
  try {
    const db = await readyDb();
    const rows = await db
      .select({ startsAt: appointmentSlots.startsAt, endsAt: appointmentSlots.endsAt })
      .from(appointmentSlots)
      .where(bookedOn(date.data));
    return NextResponse.json({ taken: takenTimes(date.data, rows) });
  } catch (err) {
    console.error("[booking] availability lookup failed", err);
    return fail("server", 500);
  }
}

export async function POST(request: Request) {
  const parsed = bodySchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("invalid", 400);
  const data = parsed.data;

  if (data.website) return NextResponse.json({ ok: true });
  if (data.date < firstBookableDay(new Date())) return fail("tooSoon", 400);
  if (isConnectionLimited(clientIp(request)) || isEmailLimited(data.email.toLowerCase())) return fail("rate", 429);

  const startsAt = slotStart(data.date, data.time);
  const createdAt = new Date().toISOString();
  /** Printed on the visitor's boarding pass and quoted in the e-mails. */
  let ticket: { reference: string; sequence: number };

  try {
    const db = await readyDb();
    const saved = await db.transaction(async (tx) => {
      const sameDay = await tx
        .select({ startsAt: appointmentSlots.startsAt, endsAt: appointmentSlots.endsAt, bookingId: bookings.id })
        .from(appointmentSlots)
        .leftJoin(bookings, eq(bookings.slotId, appointmentSlots.id))
        .where(bookedOn(data.date));
      if (sameDay.some((slot) => overlaps(slot, startsAt))) return null;

      const [slot] = await tx
        .insert(appointmentSlots)
        .values({
          startsAt: startsAt.toISOString(),
          endsAt: new Date(startsAt.getTime() + SLOT_MINUTES * 60 * 1000).toISOString(),
          timezone: "Africa/Lome",
          available: false,
          createdAt,
        })
        .returning({ id: appointmentSlots.id });
      const [booking] = await tx
        .insert(bookings)
        .values({
          slotId: slot.id,
          name: data.name,
          email: data.email,
          topic: data.topic || null,
          message: data.message,
          status: "pending",
          createdAt,
        })
        .returning({ id: bookings.id });
      return { reference: bookingReference(booking.id), sequence: sameDay.filter((slot) => slot.bookingId).length + 1 };
    });
    if (!saved) return fail("taken", 409);
    ticket = saved;
  } catch (err) {
    console.error("[booking] could not be saved", err);
    return fail("server", 500);
  }

  try {
    await sendBookingNotification({
      to: process.env.CONTACT_EMAIL || "assounrodrigue5@gmail.com",
      name: data.name,
      email: data.email,
      topic: data.topic,
      message: data.message,
      date: data.date,
      time: data.time,
      locale: data.locale,
      reference: ticket.reference,
    });
  } catch (err) {
    // The booking is saved and visible in the database: do not fail the visitor.
    console.error("[mail] failed to send booking notification", err);
  }
  return NextResponse.json({ ok: true, ...ticket });
}

const statusSchema = z.object({ id: z.number().int().positive(), status: z.enum(["pending", "confirmed"]) });

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const parsed = statusSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail("invalid", 400);
  const db = await readyDb();
  await db.update(bookings).set({ status: parsed.data.status }).where(eq(bookings.id, parsed.data.id));
  return NextResponse.json({ ok: true });
}
