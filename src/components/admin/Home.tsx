"use client";

import { isUpcoming } from "@/lib/dates";
import { isAhead, meetingsOf, type Slot } from "./Appointments";
import type { CertificationRow, EventRow, MomentRow } from "./collections";
import { Coupon } from "./Coupon";
import { NEW, PageLink, useAdmin, type PageId } from "./context";

type Props = { slots: Slot[]; certifications: CertificationRow[]; moments: MomentRow[]; events: EventRow[] };
type Task = { page: PageId; item?: string; text: string; action: string };

const count = (n: number, one: string, many: string) => `${n} ${n > 1 ? many : one}`;

const SHORTCUTS: { page: PageId; label: string }[] = [
  { page: "certificats", label: "Un certificat" },
  { page: "photos", label: "Une photo" },
  { page: "projets", label: "Un projet" },
  { page: "evenements", label: "Un événement" },
];

/** What needs attention today, then the four things one comes here to add. */
export function Home({ slots, certifications, moments, events }: Props) {
  const { now } = useAdmin();
  const ahead = meetingsOf(slots).filter((m) => isAhead(m.startsAt, now));
  const waiting = ahead.filter((m) => m.booking.status !== "confirmed").length;
  const today = now.slice(0, 10);

  const tasks: Task[] = [];
  if (waiting) {
    tasks.push({
      page: "rendez-vous",
      text: `${count(waiting, "rendez-vous attend", "rendez-vous attendent")} votre réponse.`,
      action: "Répondre",
    });
  }
  if (!certifications.length) {
    tasks.push({ page: "certificats", item: NEW, text: "Le site n’affiche aucun certificat.", action: "En ajouter un" });
  }
  if (!moments.length) {
    tasks.push({ page: "photos", item: NEW, text: "Le site n’affiche aucune photo de vos moments forts.", action: "En ajouter une" });
  }
  if (!events.some((e) => e.published !== false && isUpcoming(e, today))) {
    tasks.push({ page: "evenements", item: NEW, text: "Aucun événement à venir n’est annoncé.", action: "En annoncer un" });
  }

  return (
    <>
      <header className="page__head">
        <h1>{new Date(now).toLocaleDateString("fr-FR", { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</h1>
      </header>
      <section>
        <h2>Prochain rendez-vous</h2>
        {ahead[0] ? <Coupon {...ahead[0]} /> : <p className="empty">Aucun rendez-vous à venir.</p>}
        {ahead.length > 1 ? (
          <PageLink page="rendez-vous" className="link">
            Voir les {ahead.length} rendez-vous
          </PageLink>
        ) : null}
      </section>
      <section>
        <h2>Ajouter</h2>
        <ul className="shortcuts">
          {SHORTCUTS.map(({ page, label }) => (
            <li key={page}>
              <PageLink page={page} item={NEW}>
                {label}
              </PageLink>
            </li>
          ))}
        </ul>
      </section>
      <section>
        <h2>À faire</h2>
        {tasks.length ? (
          <ul className="lines">
            {tasks.map((task) => (
              <li key={task.text}>
                <p className="entry">{task.text}</p>
                <div className="entry__actions">
                  <PageLink page={task.page} item={task.item} className="link">
                    {task.action}
                  </PageLink>
                </div>
              </li>
            ))}
          </ul>
        ) : (
          <p className="empty">Rien. Tout est à jour.</p>
        )}
      </section>
    </>
  );
}
