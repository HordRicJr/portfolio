"use client";

import { useEffect, useState } from "react";
import { Plane, Languages, Menu, X } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useClimb } from "@/components/stair/InvertedLenisProvider";

type Props = {
  locale: Locale;
  dict: Dictionary;
  onToggleLocale: () => void;
  sectionCount?: number;
};

const SECTION_IDS = [
  "takeoff",
  "skills",
  "leadership",
  "africa",
  "aviation",
  "art",
  "projects",
  "events",
  "moments",
  "certifications",
  "cv",
  "booking",
  "contact",
] as const;

export function SiteHeader({ locale, dict, onToggleLocale }: Props) {
  const { lenis, climb } = useClimb();
  const [open, setOpen] = useState(false);

  const activeIndex = Math.min(
    SECTION_IDS.length - 1,
    Math.max(0, Math.round(climb * (SECTION_IDS.length - 1)))
  );
  const active = SECTION_IDS[activeIndex] ?? "takeoff";

  const links = [
    { href: "#takeoff", id: "takeoff", label: dict.nav.journey },
    { href: "#skills", id: "skills", label: dict.nav.skills },
    { href: "#leadership", id: "leadership", label: dict.nav.leadership },
    { href: "#projects", id: "projects", label: dict.nav.projects },
    { href: "#moments", id: "moments", label: dict.nav.moments },
    {
      href: "#certifications",
      id: "certifications",
      label: dict.nav.certifications,
    },
    { href: "#events", id: "events", label: dict.nav.events },
    { href: "#cv", id: "cv", label: dict.nav.cv },
    { href: "#booking", id: "booking", label: dict.nav.book },
    { href: "#contact", id: "contact", label: dict.nav.contact },
  ];

  useEffect(() => {
    if (!open) return;
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.body.style.overflow = prev;
    };
  }, [open]);

  const go = (href: string) => {
    const id = href.replace("#", "");
    const el = document.getElementById(id);
    setOpen(false);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  const isActive = (id: string) => {
    if (id === "projects") {
      return ["africa", "aviation", "art", "projects"].includes(active);
    }
    return active === id;
  };

  return (
    <header className="fixed inset-x-0 top-0 z-50 border-b border-[var(--line)] bg-[var(--header-bg)] backdrop-blur-md">
      <div className="mx-auto flex w-full max-w-7xl items-center justify-between gap-3 px-3 py-2.5 sm:gap-4 sm:px-5 md:px-6 md:py-3 xl:px-8">
        <button
          type="button"
          onClick={() => go("#takeoff")}
          className="inline-flex shrink-0 items-center gap-1.5 font-display text-base font-semibold tracking-wide text-[var(--accent)] sm:gap-2 sm:text-lg lg:text-xl"
        >
          <Plane className="h-4 w-4 shrink-0 sm:h-5 sm:w-5" strokeWidth={1.75} />
          <span className="whitespace-nowrap">ASSOUN</span>
        </button>

        <nav className="hidden min-w-0 flex-1 items-center justify-center gap-0.5 lg:flex xl:gap-1.5">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => go(link.href)}
              className={cn(
                "rounded-full px-2 py-1.5 text-[11px] whitespace-nowrap transition xl:px-2.5 xl:text-xs 2xl:px-3 2xl:text-sm",
                isActive(link.id)
                  ? "bg-[var(--accent)]/12 font-semibold text-[var(--accent)]"
                  : "text-[var(--muted)] hover:text-[var(--accent-bright)]"
              )}
              aria-current={isActive(link.id) ? "page" : undefined}
            >
              {link.label}
            </button>
          ))}
        </nav>

        <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
          <button
            type="button"
            onClick={onToggleLocale}
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-2.5 py-1.5 text-xs uppercase tracking-wider text-[var(--accent)] transition hover:bg-[var(--accent)]/10"
            aria-label="Toggle language"
          >
            <Languages className="h-3.5 w-3.5" strokeWidth={1.75} />
            {locale === "fr" ? "EN" : "FR"}
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-[var(--card-border)] bg-[var(--card)] text-[var(--accent)] shadow-sm lg:hidden"
            aria-label={open ? "Close menu" : "Open menu"}
            aria-expanded={open}
          >
            {open ? (
              <X className="h-5 w-5" strokeWidth={1.75} />
            ) : (
              <Menu className="h-5 w-5" strokeWidth={1.75} />
            )}
          </button>
        </div>
      </div>

      {open ? (
        <nav
          className="max-h-[min(70vh,calc(100svh-4rem))] overflow-y-auto border-t border-[var(--line)] bg-[var(--header-bg)] px-3 py-3 lg:hidden"
          aria-label="Mobile"
        >
          <ul className="mx-auto grid max-w-6xl gap-1">
            {links.map((link) => (
              <li key={link.id}>
                <button
                  type="button"
                  onClick={() => go(link.href)}
                  className={cn(
                    "flex w-full items-center justify-between rounded-xl px-3 py-3 text-left text-sm",
                    isActive(link.id)
                      ? "bg-[var(--accent)]/12 font-semibold text-[var(--accent)]"
                      : "text-[var(--ink)] hover:bg-[var(--accent)]/8"
                  )}
                >
                  {link.label}
                </button>
              </li>
            ))}
          </ul>
        </nav>
      ) : null}

      <div className="hidden border-t border-[var(--line)] md:block lg:hidden">
        <nav className="mx-auto flex max-w-6xl gap-1 overflow-x-auto px-4 py-2 scrollbar-none">
          {links.map((link) => (
            <button
              key={link.id}
              type="button"
              onClick={() => go(link.href)}
              className={cn(
                "shrink-0 rounded-full px-3 py-1.5 text-xs whitespace-nowrap transition",
                isActive(link.id)
                  ? "bg-[var(--accent)]/12 font-semibold text-[var(--accent)]"
                  : "text-[var(--muted)]"
              )}
            >
              {link.label}
            </button>
          ))}
        </nav>
      </div>
    </header>
  );
}
