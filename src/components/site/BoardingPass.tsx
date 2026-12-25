"use client";

import { useEffect, useRef, useState } from "react";
import { SLOT_MINUTES } from "@/lib/booking";
import {
  BOARDING_MINUTES,
  CARRIER,
  LOME,
  SEAT,
  barcodeText,
  flightNumber,
  ticketNumber,
} from "@/lib/boardingPass";
import { fileSlug, saveFile } from "@/lib/browserImage";
import { calendarFile, googleCalendarUrl } from "@/lib/calendar";
import { cityCode } from "@/lib/cityCodes";
import type { Dictionary, Locale } from "@/lib/i18n";
import { nameWords } from "@/lib/nameLetters";
import type { Pass } from "@/lib/passLayout";
import { PassCards, savePass, useBarcode } from "./PassCard";

export type Trip = { start: Date; name: string; city: string; topic: string; reference: string; sequence: number };

type Props = {
  locale: Locale;
  copy: Dictionary["booking"]["pass"];
  again: string;
  trip: Trip;
  onAgain: () => void;
};

/** Shown once a slot is requested: a boarding pass in the visitor's cloth, made in their browser. */
export function BoardingPass({ locale, copy, again, trip, onAgain }: Props) {
  const card = useRef<HTMLElement>(null);
  const [failed, setFailed] = useState(false);
  const { start, name, city, topic, reference, sequence } = trip;

  // The form is much taller than the pass: without this, the visitor is left below it.
  useEffect(() => {
    card.current?.focus({ preventScroll: true });
    card.current?.scrollIntoView({ block: "start" });
  }, []);

  const fromCode = cityCode(city) ?? copy.homeCode;
  const flight = flightNumber(start);
  const barcode = useBarcode(barcodeText({ name, reference, from: fromCode, flight, start, sequence }));

  const language = locale === "fr" ? "fr-FR" : "en-GB";
  const timeOf = (date: Date, timeZone?: string) =>
    date.toLocaleTimeString(language, { hour: "2-digit", minute: "2-digit", timeZone });
  /** 03 AOÛT 2027 */
  const dayOf = (timeZone?: string) =>
    start
      .toLocaleDateString(language, { day: "2-digit", month: "short", year: "numeric", timeZone })
      .replace(".", "")
      .toUpperCase();
  const longDay = (timeZone?: string) => start.toLocaleDateString(language, { dateStyle: "full", timeZone });
  const place = (city || copy.home).toUpperCase();

  const pass: Pass = {
    title: copy.title,
    otherTitle: copy.otherTitle,
    labels: copy.labels,
    otherLabels: copy.otherLabels,
    status: copy.status,
    notice: copy.notice,
    carrier: "ASSOUN Rodrigue",
    passenger: name.toUpperCase(),
    from: { code: fromCode, place, time: timeOf(start), day: dayOf() },
    to: { code: LOME, place: "LOMÉ", time: timeOf(start, "UTC"), day: dayOf("UTC") },
    flight: `${CARRIER} ${flight}`,
    duration: `${SLOT_MINUTES} MIN`,
    // As on a pass issued before the gate is known.
    gate: "--",
    boarding: timeOf(new Date(start.getTime() - BOARDING_MINUTES * 60 * 1000)),
    seat: SEAT,
    sequence: String(sequence).padStart(3, "0"),
    reference,
    ticket: ticketNumber(start),
    topic: topic.toUpperCase(),
    barcode,
  };
  const { labels } = copy;
  const spoken: [string, string][] = [
    [labels.passenger, name],
    [labels.from, `${city || copy.home}, ${longDay()}, ${pass.from.time}`],
    [labels.to, `Lomé, ${longDay("UTC")}, ${pass.to.time}`],
    [labels.flight, pass.flight],
    [labels.boarding, pass.boarding],
    [labels.duration, pass.duration],
    [labels.gate, copy.notice],
    [labels.seat, pass.seat],
    [labels.reference, pass.reference],
    [labels.sequence, pass.sequence],
    [labels.ticket, pass.ticket],
    ...(topic ? [[labels.topic, topic] as [string, string]] : []),
  ];

  // A name without letters still gets a cloth.
  const letters = nameWords(name);
  const words = letters.length ? letters : nameWords("Lomé");
  // The pass only appears after a click, so there is always a window here.
  const url = window.location.origin;
  const event = {
    start,
    minutes: SLOT_MINUTES,
    title: copy.event,
    description: `${copy.sent} ${labels.reference} ${reference}`,
    url,
  };

  const download = async () => {
    setFailed(false);
    try {
      await savePass(card.current!, pass, `${fileSlug(copy.title)}-${reference}.png`);
    } catch {
      setFailed(true);
    }
  };
  const saveEvent = () =>
    saveFile(
      new File([calendarFile(event, crypto.randomUUID(), new Date())], "rendez-vous-assoun.ics", {
        type: "text/calendar",
      }),
    );

  return (
    <section className="boarding" id="booking" aria-labelledby="pass-title" tabIndex={-1} ref={card}>
      <p className="boarding__sent">{copy.sent}</p>
      <h3 className="sr-only" id="pass-title">
        {copy.title}
      </h3>
      <dl className="sr-only">
        {spoken.map(([term, value]) => (
          <div key={term}>
            <dt>{term}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>
      <PassCards pass={pass} words={words} id="pass" />
      <div className="actions">
        <button type="button" className="button" onClick={saveEvent}>
          {copy.calendar}
        </button>
        <button type="button" className="button button--line" onClick={() => void download()}>
          {copy.download}
        </button>
        <a className="link" href={googleCalendarUrl(event)} target="_blank" rel="noreferrer">
          Google Agenda
        </a>
        <button type="button" className="link" onClick={onAgain}>
          {again}
        </button>
      </div>
      {failed ? <p role="alert">{copy.error}</p> : null}
    </section>
  );
}
