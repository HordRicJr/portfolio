"use client";

import { useState, type FormEvent } from "react";
import { BOOKING_TIMES, SLOT_MINUTES } from "@/lib/booking";
import { Coupon, type Booking, type Meeting } from "./Coupon";
import { useAdmin } from "./context";

export type Slot = { id: number; startsAt: string; endsAt: string; available: boolean | null; booking: Booking | null };

export const meetingsOf = (slots: Slot[]): Meeting[] =>
  slots
    .flatMap((s) => (s.booking ? [{ slotId: s.id, startsAt: s.startsAt, booking: s.booking }] : []))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));

/** A meeting stays "to come" until it is over. */
export const isAhead = (startsAt: string, now: string) =>
  Date.parse(startsAt) + SLOT_MINUTES * 60 * 1000 > Date.parse(now);

const LAST_END = "22:15";
const day = (iso: string) => new Date(iso).toLocaleDateString("fr-FR", { dateStyle: "full", timeZone: "UTC" });

function absenceLabel({ startsAt, endsAt }: Slot) {
  const isWholeDay = Date.parse(endsAt) - Date.parse(startsAt) >= 24 * 60 * 60 * 1000;
  return isWholeDay ? `${day(startsAt)}, toute la journée` : `${day(startsAt)}, de ${startsAt.slice(11, 16)} à ${endsAt.slice(11, 16)}`;
}

function AbsenceForm() {
  const { send, isBusy, now } = useAdmin();
  const today = now.slice(0, 10);
  const [firstDay, setFirstDay] = useState("");
  const [lastDay, setLastDay] = useState("");
  const [isWholeDay, setIsWholeDay] = useState(true);
  const [from, setFrom] = useState("09:00");
  const [to, setTo] = useState("12:00");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    const body = { firstDay, lastDay: lastDay || firstDay, ...(isWholeDay ? {} : { from, to }) };
    if (await send({ path: "/api/slots", method: "POST", body }, "Fermé aux rendez-vous.")) {
      setFirstDay("");
      setLastDay("");
    }
  };

  return (
    <form className="absence" onSubmit={(e) => void submit(e)}>
      <div className="fields">
        <label className="field">
          <span>Premier jour</span>
          <input type="date" required min={today} value={firstDay} onChange={(e) => setFirstDay(e.target.value)} />
        </label>
        <label className="field">
          <span>Dernier jour</span>
          <input type="date" min={firstDay || today} value={lastDay} onChange={(e) => setLastDay(e.target.value)} />
          <small>Vide pour un seul jour.</small>
        </label>
        <label className="field field--check field--wide">
          <input type="checkbox" checked={isWholeDay} onChange={(e) => setIsWholeDay(e.target.checked)} />
          Toute la journée
        </label>
        {isWholeDay ? null : (
          <>
            <label className="field">
              <span>De</span>
              <select value={from} onChange={(e) => setFrom(e.target.value)}>
                {BOOKING_TIMES.map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </select>
            </label>
            <label className="field">
              <span>À</span>
              <select value={to} onChange={(e) => setTo(e.target.value)}>
                {[...BOOKING_TIMES.slice(1), LAST_END].map((time) => (
                  <option key={time}>{time}</option>
                ))}
              </select>
            </label>
          </>
        )}
      </div>
      <button type="submit" className="button" disabled={isBusy}>
        Fermer ces créneaux
      </button>
    </form>
  );
}

export function Appointments({ slots }: { slots: Slot[] }) {
  const { send, isBusy, now } = useAdmin();
  /** Each coupon is a whole cloth: the past ones are only drawn on demand. */
  const [showsPast, setShowsPast] = useState(false);
  const meetings = meetingsOf(slots);
  const ahead = meetings.filter((m) => isAhead(m.startsAt, now));
  const past = meetings.filter((m) => !isAhead(m.startsAt, now)).reverse();
  const absences = slots
    .filter((s) => !s.booking && !s.available && Date.parse(s.endsAt) > Date.parse(now))
    .sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const list = (items: Meeting[]) => (
    <ul className="coupons">
      {items.map((meeting) => (
        <li key={meeting.slotId}>
          <Coupon {...meeting} />
        </li>
      ))}
    </ul>
  );

  return (
    <>
      <header className="page__head">
        <h1>Rendez-vous</h1>
        <p>Chaque visiteur a gardé sa carte d’embarquement. Voici le talon. Les heures sont celles de Lomé.</p>
      </header>
      <h2 className="sr-only">À venir</h2>
      {ahead.length ? list(ahead) : <p className="empty">Aucun rendez-vous à venir.</p>}
      {past.length ? (
        <details className="more" onToggle={(e) => setShowsPast(e.currentTarget.open)}>
          <summary>Rendez-vous passés ({past.length})</summary>
          {showsPast ? list(past) : null}
        </details>
      ) : null}
      <section>
        <h2>Vos absences</h2>
        <p>Le site propose tous les jours de 7 h à 21 h 30. Fermez ici les moments où vous n’êtes pas libre.</p>
        <AbsenceForm />
        {absences.length ? (
          <ul className="lines">
            {absences.map((slot) => (
              <li key={slot.id}>
                <p className="entry">{absenceLabel(slot)}</p>
                <div className="entry__actions">
                  <button
                    type="button"
                    className="link"
                    disabled={isBusy}
                    onClick={() => void send({ path: `/api/slots?id=${slot.id}`, method: "DELETE" }, "Rouvert aux rendez-vous.")}
                  >
                    Rouvrir<span className="sr-only"> {absenceLabel(slot)}</span>
                  </button>
                </div>
              </li>
            ))}
          </ul>
        ) : null}
      </section>
    </>
  );
}
