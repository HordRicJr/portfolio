import { NextResponse } from "next/server";
import { z } from "zod";
import { desc, eq } from "drizzle-orm";
import { getDb } from "@/lib/db";
import { bookings, appointmentSlots } from "@/lib/db/schema";
import { sendBookingNotification } from "@/lib/mail";

const bodySchema = z.object({
  date: z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
  time: z.string().regex(/^\d{2}:\d{2}$/),
  name: z.string().min(2).max(120),
  email: z.string().email(),
  topic: z.string().max(200).optional(),
  message: z.string().trim().min(10).max(2000),
});

function startOfTomorrow() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  return d;
}

export async function POST(request: Request) {
  try {
    const json = await request.json();
    const data = bodySchema.parse(json);
    const db = getDb();

    const startsAt = new Date(`${data.date}T${data.time}:00`);
    if (Number.isNaN(startsAt.getTime())) {
      return NextResponse.json({ error: "Date/heure invalide" }, { status: 400 });
    }

    const min = startOfTomorrow();
    if (startsAt < min) {
      return NextResponse.json(
        {
          error:
            "Merci de choisir une date à partir de demain (au moins 1 jour à l'avance).",
        },
        { status: 400 }
      );
    }

    const endsAt = new Date(startsAt.getTime() + 45 * 60 * 1000);
    const now = new Date().toISOString();
    const startsIso = startsAt.toISOString();

    await db.insert(appointmentSlots).values({
      startsAt: startsIso,
      endsAt: endsAt.toISOString(),
      timezone: "Africa/Lome",
      available: false,
      createdAt: now,
    });

    const recent = await db
      .select()
      .from(appointmentSlots)
      .orderBy(desc(appointmentSlots.id))
      .limit(5);
    const created =
      recent.find((r) => r.startsAt === startsIso) ?? recent[0] ?? null;

    if (!created?.id) {
      return NextResponse.json({ error: "Slot create failed" }, { status: 500 });
    }

    await db.insert(bookings).values({
      slotId: created.id,
      name: data.name,
      email: data.email,
      topic: data.topic ?? null,
      message: data.message,
      status: "pending",
      createdAt: now,
    });

    // Mark slot taken (already inserted as unavailable)
    await db
      .update(appointmentSlots)
      .set({ available: false })
      .where(eq(appointmentSlots.id, created.id));

    const notifyTo = process.env.CONTACT_EMAIL || "assounrodrigue5@gmail.com";
    const slotLabel = `${data.date.split("-").reverse().join("/")} à ${data.time}`;

    try {
      await sendBookingNotification({
        to: notifyTo,
        name: data.name,
        email: data.email,
        topic: data.topic,
        message: data.message,
        slotStartsAt: slotLabel,
      });
    } catch (mailErr) {
      console.error("[mail] failed to send booking notification", mailErr);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    if (err instanceof z.ZodError) {
      return NextResponse.json({ error: "Données invalides" }, { status: 400 });
    }
    console.error(err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
