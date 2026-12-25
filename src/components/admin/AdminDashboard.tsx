"use client";

import { useEffect, useMemo, useRef, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Appointments, isAhead, type Slot } from "./Appointments";
import { Collection } from "./Collection";
import {
  certificateRules,
  eventRules,
  photoRules,
  projectRules,
  type CertificationRow,
  type EventRow,
  type MomentRow,
  type ProjectRow,
} from "./collections";
import { AdminContext, PAGES, PageLink, useOpenPage, type PageId, type Send } from "./context";
import { Home } from "./Home";
import { Presentation, Resume, type ProfileRow } from "./ProfilePages";

export type DashboardData = {
  profile: ProfileRow | null;
  projects: ProjectRow[];
  events: EventRow[];
  slots: Slot[];
  certifications: CertificationRow[];
  moments: MomentRow[];
};

type Props = DashboardData & {
  now: string;
  /** Changes stay on this computer: the public site has another database. */
  isTest: boolean;
};

type Notice = { text: string; isError: boolean };

export function AdminDashboard({ now, isTest, ...data }: Props) {
  const { profile, projects, events, slots, certifications, moments } = data;
  const router = useRouter();
  const { page, item } = useOpenPage();
  const [notice, setNotice] = useState<Notice | null>(null);
  const [isSending, setIsSending] = useState(false);
  const [isReloading, startReload] = useTransition();
  const isBusy = isSending || isReloading;
  const menu = useRef<HTMLElement>(null);

  useEffect(() => {
    window.scrollTo(0, 0);
    // On a phone the menu scrolls sideways.
    menu.current?.querySelector("[aria-current]")?.scrollIntoView({ block: "nearest", inline: "center" });
  }, [page]);

  useEffect(() => {
    if (!notice || notice.isError) return;
    const timer = window.setTimeout(() => setNotice(null), 6000);
    return () => window.clearTimeout(timer);
  }, [notice]);

  const tools = useMemo(() => {
    const tell = (text: string, isError = false) => setNotice(text ? { text, isError } : null);
    const send: Send = async ({ path, method, body }, done) => {
      setIsSending(true);
      setNotice(null);
      try {
        const res = await fetch(path, {
          method,
          ...(body instanceof FormData
            ? { body }
            : body
              ? { headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) }
              : {}),
        });
        if (res.status === 401) {
          tell("Votre session a expiré. Ouvrez la page de connexion dans un autre onglet, puis réessayez.", true);
          return false;
        }
        if (!res.ok) {
          const answer = (await res.json().catch(() => null)) as { error?: unknown } | null;
          const reason = res.status === 400 && typeof answer?.error === "string" ? answer.error : null;
          tell(reason ?? "Rien n’a été enregistré. Vérifiez les champs, puis réessayez.", true);
          return false;
        }
        tell(done);
        // After the form has closed: that changes the address, which would cancel the reload.
        window.setTimeout(() => startReload(() => router.refresh()));
        return true;
      } catch {
        tell("Pas de connexion. Rien n’a été enregistré.", true);
        return false;
      } finally {
        setIsSending(false);
      }
    };
    return { send, tell };
  }, [router]);

  const logout = async () => {
    await fetch("/api/auth/login", { method: "DELETE" });
    router.push("/admin");
    router.refresh();
  };

  const counts: Partial<Record<PageId, number>> = {
    "rendez-vous": slots.filter((s) => s.booking && isAhead(s.startsAt, now)).length,
    certificats: certifications.length,
    photos: moments.length,
    projets: projects.length,
    evenements: events.length,
  };

  const content = () => {
    switch (page) {
      case "accueil":
        return <Home {...{ slots, certifications, moments, events }} />;
      case "rendez-vous":
        return <Appointments slots={slots} />;
      case "certificats":
        return <Collection key={page} rules={certificateRules} rows={certifications} item={item} />;
      case "photos":
        return <Collection key={page} rules={photoRules} rows={moments} item={item} />;
      case "projets":
        return <Collection key={page} rules={projectRules} rows={projects} item={item} />;
      case "evenements":
        return <Collection key={page} rules={eventRules} rows={events} item={item} />;
      case "presentation":
        return profile ? <Presentation row={profile} /> : null;
      case "cv":
        return profile ? <Resume row={profile} /> : null;
    }
  };

  return (
    <AdminContext.Provider value={{ ...tools, isBusy, now, error: notice?.isError ? notice.text : null }}>
      <div className="desk">
        <nav className="menu" aria-label="Administration" ref={menu}>
          <p className="menu__name">ASSOUN <span>Rodrigue</span></p>
          <ul>
            {PAGES.map(({ id, label }) => (
              <li key={id}>
                <PageLink page={id} current={id === page}>
                  {label}
                  {counts[id] === undefined ? null : <span className="menu__count">{counts[id]}</span>}
                </PageLink>
              </li>
            ))}
          </ul>
          <div className="menu__foot">
            <a className="link" href="/" target="_blank">
              Voir le site
            </a>
            <button type="button" className="link" onClick={() => void logout()}>
              Se déconnecter
            </button>
          </div>
        </nav>
        <main className="page" aria-busy={isBusy}>
          {isTest ? (
            <p className="test">
              Base de test sur cet ordinateur : ce que vous changez ici n’apparaît pas sur le site en ligne.
            </p>
          ) : null}
          {content() ?? <p className="empty">Le profil n’existe pas encore dans la base. Lancez « npm run db:sync ».</p>}
        </main>
      </div>
      <div className={`toast ${notice?.isError ? "toast--error" : ""}`} role="status">
        {notice ? (
          <>
            <p>{notice.text}</p>
            <button type="button" onClick={() => tools.tell("")}>
              Fermer
            </button>
          </>
        ) : null}
      </div>
    </AdminContext.Provider>
  );
}
