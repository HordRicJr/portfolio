"use client";

import { format } from "date-fns";
import { fr as frLocale, enUS } from "date-fns/locale";
import { MapPin, CalendarRange } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";

export type EventItem = {
  id: number;
  titleFr: string;
  titleEn: string;
  descFr: string;
  descEn: string;
  location: string | null;
  startsAt: string;
  url: string | null;
  published: boolean | null;
};

type Props = {
  dict: Dictionary;
  locale: Locale;
  events: EventItem[];
  embedded?: boolean;
};

function EventList({
  events,
  locale,
  dateLocale,
}: {
  events: EventItem[];
  locale: Locale;
  dateLocale: typeof frLocale;
}) {
  return (
    <ul className="mt-6 space-y-3">
      {events.map((event) => (
        <li key={event.id} className="border-b border-[var(--line)] py-4">
          <div className="flex flex-wrap items-center gap-3 text-xs font-medium text-[var(--gold)]">
            <span className="inline-flex items-center gap-1.5">
              <CalendarRange className="h-3.5 w-3.5" strokeWidth={1.75} />
              {format(new Date(event.startsAt), "d MMM yyyy", {
                locale: dateLocale,
              })}
            </span>
            {event.location ? (
              <span className="inline-flex items-center gap-1.5 text-[var(--muted)]">
                <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                {event.location}
              </span>
            ) : null}
          </div>
          <h3 className="mt-2 font-display text-xl font-semibold text-[var(--ink)]">
            {locale === "fr" ? event.titleFr : event.titleEn}
          </h3>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
            {locale === "fr" ? event.descFr : event.descEn}
          </p>
          {event.url ? (
            <a
              href={event.url}
              target="_blank"
              rel="noreferrer"
              className="mt-3 inline-block text-xs text-[var(--gold)] hover:text-[var(--gold-bright)]"
            >
              Link
            </a>
          ) : null}
        </li>
      ))}
    </ul>
  );
}

export function EventsSection({ dict, locale, events, embedded }: Props) {
  const list = events.filter((e) => e.published !== false);
  const dateLocale = locale === "fr" ? frLocale : enUS;
  const Wrapper = embedded ? "div" : "section";

  const startOfToday = new Date();
  startOfToday.setHours(0, 0, 0, 0);

  const upcoming = list
    .filter((e) => new Date(e.startsAt) >= startOfToday)
    .sort(
      (a, b) =>
        new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime()
    );
  const past = list
    .filter((e) => new Date(e.startsAt) < startOfToday)
    .sort(
      (a, b) =>
        new Date(b.startsAt).getTime() - new Date(a.startsAt).getTime()
    );

  return (
    <Wrapper
      id={embedded ? undefined : "events"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.nav.events}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.events.title}
      </h2>

      {list.length === 0 ? (
        <p className="mt-8 text-[var(--muted)]">{dict.events.empty}</p>
      ) : (
        <div className="mt-8 space-y-10">
          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
              {dict.events.upcoming}
            </h3>
            {upcoming.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">
                {dict.events.upcomingEmpty}
              </p>
            ) : (
              <EventList
                events={upcoming}
                locale={locale}
                dateLocale={dateLocale}
              />
            )}
          </div>

          <div>
            <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
              {dict.events.past}
            </h3>
            {past.length === 0 ? (
              <p className="mt-4 text-sm text-[var(--muted)]">
                {dict.events.pastEmpty}
              </p>
            ) : (
              <EventList events={past} locale={locale} dateLocale={dateLocale} />
            )}
          </div>
        </div>
      )}
    </Wrapper>
  );
}
