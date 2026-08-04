"use client";

import Image from "next/image";
import { motion } from "framer-motion";
import { ArrowUp, CalendarClock } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { TakeoffFlightOrbit } from "@/components/TakeoffFlightOrbit";
import { useClimb } from "@/components/stair/InvertedLenisProvider";

type Profile = {
  fullName: string;
  headlineFr: string;
  headlineEn: string;
  msaTitle: string | null;
  photoUrl: string | null;
};

type Props = {
  dict: Dictionary;
  locale: "fr" | "en";
  profile: Profile;
  embedded?: boolean;
};

export function ChapterTakeoff({ dict, locale, profile, embedded }: Props) {
  const headline = locale === "fr" ? profile.headlineFr : profile.headlineEn;
  const Wrapper = embedded ? "div" : "section";
  const { lenis } = useClimb();

  const go = (id: string) => {
    const el = document.getElementById(id);
    if (!el) return;
    if (lenis) lenis.scrollTo(el, { offset: 0 });
    else el.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <Wrapper
      id={embedded ? undefined : "takeoff"}
      className={embedded ? "w-full" : "chapter-shell bg-hero-glow"}
    >
      <div className="relative overflow-visible px-7 py-9 sm:p-8 md:p-9 lg:p-11">
        <TakeoffFlightOrbit />

        <div className="relative z-10 grid items-center gap-5 sm:gap-7 md:grid-cols-[1.15fr_0.85fr] md:gap-8 lg:gap-10">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7 }}
          >
            <p className="mb-2 text-[10px] font-semibold uppercase tracking-[0.2em] text-[var(--gold)] sm:mb-3 sm:text-xs sm:tracking-[0.22em]">
              {dict.hero.eyebrow}
            </p>
            <p className="mb-1.5 font-display text-xs text-[var(--muted)] sm:mb-2 sm:text-sm">
              {dict.chapters.takeoff.label} · {dict.chapters.takeoff.title}
            </p>
            <h1 className="font-display text-3xl font-semibold leading-none tracking-wide text-[var(--ink)] sm:text-4xl md:text-5xl lg:text-6xl">
              ASSOUN
            </h1>
            <p className="mt-1.5 font-display text-sm font-medium tracking-wide text-[var(--muted)] sm:mt-2 sm:text-base md:text-lg">
              Akomagni Kodjovi Rodrigue
            </p>
            <p className="mt-3 max-w-xl text-sm font-semibold leading-snug text-[var(--ink)] sm:mt-4 sm:text-base md:text-lg">
              {headline}
            </p>
            <p className="mt-3 max-w-xl text-sm font-medium leading-relaxed text-[var(--muted)] sm:mt-4 sm:text-[15px] md:text-base">
              {dict.hero.ambition}
            </p>
            <div className="mt-4 flex flex-wrap gap-2 sm:mt-5">
              <span className="rounded-full border border-[var(--card-border)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] sm:text-[11px]">
                {dict.hero.pillars.africa}
              </span>
              <span className="rounded-full border border-[var(--card-border)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] sm:text-[11px]">
                {dict.hero.pillars.aviation}
              </span>
              <span className="rounded-full border border-[var(--card-border)] px-2.5 py-1 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--accent)] sm:text-[11px]">
                {dict.hero.pillars.community}
              </span>
            </div>
            <div className="mt-5 flex flex-col gap-2.5 sm:mt-8 sm:flex-row sm:flex-wrap sm:gap-3">
              <button
                type="button"
                onClick={() => go("africa")}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-[var(--gold)] px-5 py-2.5 text-sm font-semibold text-[#fffaf3] transition hover:bg-[var(--gold-bright)]"
              >
                {dict.hero.ctaPrimary}
                <ArrowUp className="h-4 w-4" strokeWidth={1.75} />
              </button>
              <button
                type="button"
                onClick={() => go("booking")}
                className="inline-flex items-center justify-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-5 py-2.5 text-sm font-medium text-[var(--ink)] transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
              >
                <CalendarClock className="h-4 w-4" strokeWidth={1.75} />
                {dict.hero.ctaSecondary}
              </button>
            </div>
            <p className="mt-6 flex items-center gap-2 text-[10px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)] sm:mt-8 sm:text-xs sm:tracking-[0.2em]">
              <ArrowUp className="h-3.5 w-3.5 animate-bounce" strokeWidth={1.75} />
              {dict.hero.scrollHint}
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, scale: 0.96 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.8, delay: 0.1 }}
            className="relative mx-auto w-full max-w-[13.5rem] sm:max-w-sm md:max-w-md"
          >
            <div className="mask-frame relative aspect-[4/5] overflow-hidden rounded-2xl sm:rounded-[2rem]">
              <Image
                src={profile.photoUrl || "/images/profile.jpg"}
                alt="ASSOUN Akomagni Kodjovi Rodrigue"
                fill
                priority
                className="object-cover object-top"
                sizes="(max-width: 640px) 220px, (max-width: 768px) 50vw, 420px"
              />
              <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-[var(--bg)]/70 via-transparent to-transparent" />
            </div>
          </motion.div>
        </div>
      </div>
    </Wrapper>
  );
}
