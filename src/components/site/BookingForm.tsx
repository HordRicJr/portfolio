"use client";

import dynamic from "next/dynamic";
import { useEffect, useState, useSyncExternalStore, type FormEvent } from "react";
import { BOOKING_TIMES, firstBookableDay, slotStart, type BookingError } from "@/lib/booking";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Trip } from "./BoardingPass";

const loadPass = () => import("./BoardingPass").then((m) => m.BoardingPass);
const BoardingPass = dynamic(loadPass, { ssr: false });

type Props = { locale: Locale; copy: Dictionary["booking"]; email: string };

const DEFAULT_TIME = "10:00";
const neverChanges = () => () => {};
const tomorrow = () => firstBookableDay(new Date());

export function BookingForm({ locale, copy, email }: Props) {
  // The page is cached, so "tomorrow" is only known in the visitor's browser.
  const firstDay = useSyncExternalStore(neverChanges, tomorrow, () => "");
  const [chosenDate, setDate] = useState<string | null>(null);
  const [chosenTime, setTime] = useState(DEFAULT_TIME);
  const [booked, setBooked] = useState({ date: "", times: [] as string[] });
  const [isSending, setIsSending] = useState(false);
  const [confirmed, setConfirmed] = useState<Trip | null>(null);
  const [error, setError] = useState<BookingError | null>(null);

  const date = chosenDate ?? firstDay;
  const taken = booked.date === date ? booked.times : [];
  const time = taken.includes(chosenTime)
    ? (BOOKING_TIMES.find((t) => t >= DEFAULT_TIME && !taken.includes(t)) ?? chosenTime)
    : chosenTime;

  useEffect(() => {
    if (!date) return;
    const abort = new AbortController();
    fetch(`/api/bookings?date=${date}`, { signal: abort.signal })
      .then((res) => (res.ok ? res.json() : { taken: [] }))
      .then((data: { taken: string[] }) => setBooked({ date, times: data.taken }))
      // The server checks again on submit, so a failed lookup only hides the hint.
      .catch(() => {});
    return () => abort.abort();
  }, [date, confirmed]);

  const start = date ? slotStart(date, time) : null;
  const isAbroad = start !== null && start.getTimezoneOffset() !== 0;

  async function onSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    // The city is only printed on the boarding pass; it is not sent.
    const { city, ...form } = Object.fromEntries(new FormData(event.currentTarget)) as Record<string, string>;
    setIsSending(true);
    void loadPass().catch(() => {});
    setError(null);
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, date, time, locale }),
      });
      if (res.ok) {
        const { reference = "------", sequence = 1 } = (await res.json()) as Partial<Trip>;
        setConfirmed({
          start: slotStart(date, time),
          name: form.name.trim(),
          city: city.trim(),
          topic: form.topic.trim(),
          reference,
          sequence,
        });
      } else {
        const data = (await res.json().catch(() => ({}))) as { error?: BookingError };
        setError(data.error && data.error in copy.errors ? data.error : "server");
      }
    } catch {
      setError("server");
    }
    setIsSending(false);
  }

  if (confirmed) {
    return (
      <BoardingPass
        locale={locale}
        copy={copy.pass}
        again={copy.again}
        trip={confirmed}
        onAgain={() => setConfirmed(null)}
      />
    );
  }

  return (
    <form className="booking" id="booking" onSubmit={onSubmit}>
      <h3>{copy.title}</h3>
      {/* Locked until the page is interactive, or early input would be lost. */}
      <fieldset className="booking__fields" disabled={!firstDay}>
        <div className="booking__row">
          <label>
            {copy.date}
            <input type="date" required min={firstDay} value={date} onChange={(e) => setDate(e.target.value)} />
          </label>
          <label>
            {copy.time}
            <select value={time} onChange={(e) => setTime(e.target.value)}>
              {BOOKING_TIMES.map((t) => (
                <option key={t} value={t} disabled={taken.includes(t)}>
                  {taken.includes(t) ? `${t} (${copy.taken})` : t}
                </option>
              ))}
            </select>
          </label>
        </div>
        {isAbroad ? (
          <p className="meta">
            {copy.yourTime}{" "}
            {new Intl.DateTimeFormat(locale === "fr" ? "fr-FR" : "en-GB", {
              weekday: "long",
              hour: "2-digit",
              minute: "2-digit",
              timeZoneName: "short",
            }).format(start)}
          </p>
        ) : null}
        <div className="booking__row">
          <label>
            {copy.name}
            <input name="name" required minLength={2} maxLength={120} autoComplete="name" />
          </label>
          <label>
            {copy.email}
            <input name="email" type="email" required autoComplete="email" />
          </label>
        </div>
        <label>
          {copy.city}
          <input name="city" maxLength={40} autoComplete="address-level2" />
        </label>
        <label>
          {copy.topic}
          <input name="topic" maxLength={200} />
        </label>
        <label>
          {copy.message}
          <textarea
            name="message"
            required
            minLength={10}
            maxLength={2000}
            rows={5}
            aria-describedby="message-hint"
          />
        </label>
        <p className="meta" id="message-hint">
          {copy.messageHint}
        </p>
        <label className="booking__trap" aria-hidden>
          Website
          <input name="website" tabIndex={-1} autoComplete="off" />
        </label>
        {error ? (
          <p className="booking__error" role="alert">
            {copy.errors[error]} {error === "server" || error === "rate" ? <a href={`mailto:${email}`}>{email}</a> : null}
          </p>
        ) : null}
        <button type="submit" className="button" disabled={isSending}>
          {isSending ? copy.sending : copy.submit}
        </button>
      </fieldset>
    </form>
  );
}
