"use client";

import { NamePrint, firstDye, printSize } from "@/components/cloth/NamePrint";
import { CARRIER, SEAT, bookingReference, flightNumber } from "@/lib/boardingPass";
import { nameWords } from "@/lib/nameLetters";
import type { bookings } from "@/lib/db/schema";
import { useAdmin } from "./context";

export type Booking = Pick<typeof bookings.$inferSelect, "id" | "name" | "email" | "topic" | "message" | "status">;
export type Meeting = { slotId: number; startsAt: string; booking: Booking };

/** Tall next to a long message, wide on a phone. */
const CLOTH = { width: 520, height: 640, scale: 0.46 };

const dayOf = (start: Date) => start.toLocaleDateString("fr-FR", { dateStyle: "full", timeZone: "UTC" });
const timeOf = (start: Date) => start.toISOString().slice(11, 16);

function replyLink({ name, email }: Booking, start: Date, reference: string) {
  const subject = `Rendez-vous du ${dayOf(start)} (${reference})`;
  const body = [
    `Bonjour ${name},`,
    `Je confirme notre rendez-vous du ${dayOf(start)} à ${timeOf(start)}, heure de Lomé (GMT).`,
    "Lien de la réunion : ",
    "À bientôt,\nASSOUN Akomagni Kodjovi Rodrigue",
  ].join("\n\n");
  return `mailto:${encodeURIComponent(email)}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}

/**
 * At the gate, the passenger leaves with the card and the agent keeps the coupon.
 * The visitor has the boarding pass; this is the part that stays here.
 */
export function Coupon({ slotId, startsAt, booking }: Meeting) {
  const { send, isBusy } = useAdmin();
  const start = new Date(startsAt);
  const reference = bookingReference(booking.id);
  const isConfirmed = booking.status === "confirmed";
  const letters = nameWords(booking.name);
  const words = letters.length ? letters : nameWords("Lomé");

  const mark = (status: "confirmed" | "pending", done: string) =>
    void send({ path: "/api/bookings", method: "PATCH", body: { id: booking.id, status } }, done);
  const cancel = () => {
    if (!window.confirm(`Annuler le rendez-vous de ${booking.name} ? Le créneau redevient libre et la demande est effacée.`)) return;
    void send({ path: `/api/slots?id=${slotId}`, method: "DELETE" }, "Rendez-vous annulé. Pensez à prévenir la personne.");
  };

  return (
    <article className="coupon">
      <div className="coupon__cloth">
        <NamePrint
          words={words}
          dye={firstDye(words)}
          id={`coupon-${booking.id}`}
          {...printSize(CLOTH.width, CLOTH.height, CLOTH.scale)}
          scale={CLOTH.scale}
        />
      </div>
      <div className="coupon__main">
        <p className="coupon__when">
          <time dateTime={startsAt}>{timeOf(start)}</time> {dayOf(start)}
        </p>
        <h3>{booking.name}</h3>
        {booking.topic ? <p className="coupon__topic">{booking.topic}</p> : null}
        <p className="coupon__message">{booking.message}</p>
        <div className="actions">
          {isConfirmed ? (
            <>
              <a className="button button--line" href={`mailto:${encodeURIComponent(booking.email)}`}>
                Écrire un e-mail
              </a>
              <button type="button" className="link" disabled={isBusy} onClick={() => mark("pending", "Remis à confirmer.")}>
                Remettre à confirmer
              </button>
            </>
          ) : (
            <a
              className="button"
              href={replyLink(booking, start, reference)}
              onClick={() => mark("confirmed", "Marqué confirmé. Envoyez l’e-mail qui vient de s’ouvrir.")}
            >
              Confirmer par e-mail
            </a>
          )}
          <button type="button" className="link link--danger" disabled={isBusy} onClick={cancel}>
            Annuler
          </button>
        </div>
      </div>
      <dl className="coupon__stub">
        <div>
          <dt>Référence</dt>
          <dd>{reference}</dd>
        </div>
        <div>
          <dt>Vol</dt>
          <dd>
            {CARRIER} {flightNumber(start)}
          </dd>
        </div>
        <div>
          <dt>Place</dt>
          <dd>{SEAT}</dd>
        </div>
        <div>
          <dt>Statut</dt>
          <dd className={isConfirmed ? "is-done" : "is-waiting"}>{isConfirmed ? "Confirmé" : "À confirmer"}</dd>
        </div>
      </dl>
    </article>
  );
}
