"use client";

import { useRef, useState, type ReactNode } from "react";
import { barcodeText, CARRIER, LOME, SEAT, ticketNumber } from "@/lib/boardingPass";
import { fileSlug } from "@/lib/browserImage";
import { isLeapYear } from "@/lib/feasts";
import { getDictionary, type Dictionary, type Locale } from "@/lib/i18n";
import { nameWords } from "@/lib/nameLetters";
import type { Pass } from "@/lib/passLayout";
import { PassCards, savePass, useBarcode } from "./PassCard";

type Props = { locale: Locale; copy: Dictionary["wishes"]; year: number; name: string; send: ReactNode };

/** A boarding pass for the whole year: it leaves Lomé at midnight and lands on 31 December. */
export function NewYearPass({ locale, copy, year, name, send }: Props) {
  const place = useRef<HTMLDivElement>(null);
  const [failed, setFailed] = useState(false);
  const words = getDictionary(locale).booking.pass;
  const start = new Date(Date.UTC(year, 0, 1));
  const reference = `WAX${String(year).slice(2)}A`;
  const passenger = name || copy.pass.you;
  const barcode = useBarcode(
    barcodeText({ name: passenger, reference, from: LOME, flight: String(year), start, sequence: 1 }),
  );
  const day = (date: Date) =>
    date
      .toLocaleDateString(locale === "fr" ? "fr-FR" : "en-GB", { day: "2-digit", month: "short", year: "numeric", timeZone: "UTC" })
      .replace(".", "")
      .toUpperCase();
  const days = copy.pass.days.replace("{days}", String(isLeapYear(year) ? 366 : 365));
  const { labels } = words;

  const pass: Pass = {
    title: words.title,
    otherTitle: words.otherTitle,
    labels,
    otherLabels: words.otherLabels,
    status: copy.annee.title,
    notice: copy.pass.notice.replace("{year}", String(year)),
    carrier: "ASSOUN Rodrigue",
    passenger: passenger.toUpperCase(),
    from: { code: LOME, place: "LOMÉ", time: "00:00", day: day(start) },
    to: { code: String(year), place: copy.pass.destination.toUpperCase(), time: "23:59", day: day(new Date(Date.UTC(year, 11, 31))) },
    flight: `${CARRIER} ${year}`,
    duration: days.toUpperCase(),
    gate: "01",
    boarding: "00:00",
    seat: SEAT,
    sequence: "001",
    reference,
    ticket: ticketNumber(start),
    topic: copy.pass.topic.toUpperCase(),
    barcode,
  };
  const spoken: [string, string][] = [
    [labels.passenger, passenger],
    [labels.from, `Lomé, ${pass.from.day}, 00:00`],
    [labels.to, `${year}, ${copy.pass.destination}`],
    [labels.flight, pass.flight],
    [labels.duration, days],
    [labels.boarding, pass.notice],
  ];
  // A name without letters still gets a cloth.
  const letters = nameWords(name);
  const spelled = letters.length ? letters : nameWords(copy.annee.title);

  const download = async () => {
    setFailed(false);
    try {
      await savePass(place.current!, pass, `${year}-${fileSlug(passenger)}.png`);
    } catch {
      setFailed(true);
    }
  };

  return (
    <div className="wish__pass" ref={place}>
      <dl className="sr-only">
        {spoken.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <PassCards pass={pass} words={spelled} id="new-year" />
      <div className="actions">
        {send}
        <button type="button" className="link" onClick={() => void download()}>
          {copy.download}
        </button>
      </div>
      {failed ? <p role="alert">{copy.error}</p> : null}
    </div>
  );
}
