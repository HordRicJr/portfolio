import type { PartialDate } from "@/content/types";
import type { Locale } from "@/lib/i18n";

const TAGS: Record<Locale, string> = { fr: "fr-FR", en: "en-GB" };

/** Formats a date only as precisely as it is known: 2026, June 2026, 20 June 2026. */
export function formatPartialDate(date: PartialDate, locale: Locale): string {
  const [year, month, day] = date.slice(0, 10).split("-");
  if (!month) return year;
  return new Intl.DateTimeFormat(TAGS[locale], {
    year: "numeric",
    month: "long",
    ...(day ? { day: "numeric" } : {}),
    timeZone: "UTC",
  }).format(new Date(Date.UTC(+year, +month - 1, day ? +day : 1)));
}

export function formatPeriod(
  start: PartialDate,
  end: PartialDate | "now" | undefined | null,
  locale: Locale
): string {
  const from = formatPartialDate(start, locale);
  if (!end || end === start) return from;
  if (end === "now") return locale === "fr" ? `Depuis ${from}` : `Since ${from}`;
  return `${from} ${locale === "fr" ? "à" : "to"} ${formatPartialDate(end, locale)}`;
}

/** Position on a time axis, in years. Vague dates sit in the middle of their span. */
export function toDecimalYear(date: PartialDate): number {
  const [year, month, day] = date.slice(0, 10).split("-").map(Number);
  if (!month) return year + 0.5;
  return year + (month - 1 + (day ? (day - 1) / 31 : 0.5)) / 12;
}

/** True until the day (or month, or year) of the event is over. */
export function isUpcoming(
  event: { startsAt: PartialDate; endsAt?: PartialDate | null },
  today: string
): boolean {
  const last = (event.endsAt || event.startsAt).slice(0, 10);
  return last >= today.slice(0, last.length);
}
