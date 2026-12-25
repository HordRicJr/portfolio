"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";

const SECTIONS = [
  "projects",
  "cloth",
  "skills",
  "journey",
  "events",
  "contact",
] as const;

export function Header({
  locale,
  nav,
}: {
  locale: Locale;
  nav: Dictionary["nav"];
}) {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) =>
      event.key === "Escape" && setOpen(false);
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open]);

  // The address bar shows "/" and "/en/…", but a rewritten path can also start with /fr.
  const page = pathname.replace(/^\/(fr|en)(?=\/|$)/, "") || "/";
  const other: Locale = locale === "fr" ? "en" : "fr";

  return (
    <header className="header" data-open={open}>
      <div className="wrap header__bar">
        <Link
          className="header__name"
          href={localePath(locale)}
          onClick={() => setOpen(false)}
        >
          <strong>ASSOUN</strong> Akomagni Kodjovi Rodrigue
        </Link>
        <button
          type="button"
          className="header__toggle"
          aria-expanded={open}
          aria-controls="menu"
          onClick={() => setOpen((value) => !value)}
        >
          {open ? nav.close : nav.menu}
        </button>
        <nav id="menu" className="header__nav" aria-label={nav.label}>
          {SECTIONS.map((id) => (
            <Link
              key={id}
              className={id === "cloth" ? "header__cloth" : undefined}
              href={localePath(locale, `/#${id}`)}
              onClick={() => setOpen(false)}
            >
              {nav[id]}
            </Link>
          ))}
          <Link
            href={localePath(other, page)}
            hrefLang={other}
            lang={other}
            aria-label={nav.switchLabel}
            className="header__lang"
            onClick={() => setOpen(false)}
          >
            {nav.switch}
          </Link>
          <Link
            className="button button--small"
            href={localePath(locale, "/#booking")}
            onClick={() => setOpen(false)}
          >
            {nav.book}
          </Link>
        </nav>
      </div>
    </header>
  );
}
