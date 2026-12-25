import { formatPeriod, isUpcoming } from "@/lib/dates";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { SiteEvent } from "@/lib/site";

const SHOWN = 6;

type Props = { locale: Locale; copy: Dictionary["events"]; events: SiteEvent[]; today: string };

export function Events({ locale, copy, events, today }: Props) {
  const upcoming = events.filter((e) => isUpcoming(e, today)).reverse();
  const past = events.filter((e) => !isUpcoming(e, today));
  const list = (items: SiteEvent[]) => (
    <ul className="events">
      {items.map((event) => (
        <li key={event.slug}>
          <p className="events__when">{formatPeriod(event.startsAt, event.endsAt, locale)}</p>
          <div>
            <h3>{event.title[locale]}</h3>
            <p>{event.desc[locale]}</p>
            <p className="meta">
              {event.location === "En ligne" && locale === "en" ? "Online" : event.location}
            </p>
            {event.url ? (
              <a className="link" href={event.url}>
                {copy.link}
                <span className="sr-only"> ({event.title[locale]})</span>
              </a>
            ) : null}
          </div>
        </li>
      ))}
    </ul>
  );

  return (
    <section className="section wrap" id="events" aria-labelledby="events-title">
      <div className="section__head">
        <h2 id="events-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      {upcoming.length > 0 ? (
        <div className="events__next">
          <h3>{copy.upcoming}</h3>
          {list(upcoming)}
        </div>
      ) : null}
      {list(past.slice(0, SHOWN))}
      {past.length > SHOWN ? (
        <details className="events__more">
          <summary>
            {copy.more} ({past.length - SHOWN})
          </summary>
          {list(past.slice(SHOWN))}
        </details>
      ) : null}
    </section>
  );
}
