/** Appointment rules. Lomé is on GMT all year, so slot times are UTC. */

export type BookingError = "taken" | "tooSoon" | "invalid" | "rate" | "server";

export const SLOT_MINUTES = 45;

/** 07:00 to 21:30, every half hour. */
export const BOOKING_TIMES = Array.from({ length: 30 }, (_, i) => {
  const minutes = 7 * 60 + i * 30;
  return `${String(Math.floor(minutes / 60)).padStart(2, "0")}:${String(minutes % 60).padStart(2, "0")}`;
});

export function slotStart(date: string, time: string): Date {
  return new Date(`${date}T${time}:00Z`);
}

/** Tomorrow in Lomé, as YYYY-MM-DD. */
export function firstBookableDay(now: Date): string {
  return new Date(now.getTime() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

/** A time that cannot be booked: an appointment, or an absence set in the admin. */
export type Busy = { startsAt: string; endsAt: string };

/** True when a meeting starting then would overlap the busy time. */
export function overlaps(busy: Busy, start: Date): boolean {
  const end = start.getTime() + SLOT_MINUTES * 60 * 1000;
  return Date.parse(busy.startsAt) < end && start.getTime() < Date.parse(busy.endsAt);
}

export function takenTimes(date: string, busy: Busy[]): string[] {
  return BOOKING_TIMES.filter((time) => busy.some((b) => overlaps(b, slotStart(date, time))));
}
