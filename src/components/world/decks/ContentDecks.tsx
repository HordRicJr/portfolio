"use client";

import type { Dictionary, Locale } from "@/lib/i18n";

type Profile = {
  fullName: string;
  headlineFr: string;
  headlineEn: string;
  bioFr: string;
  bioEn: string;
  objectivesFr: string;
  objectivesEn: string;
  photoUrl: string | null;
  msaTitle: string | null;
};

type Props = {
  dict: Dictionary;
  locale: Locale;
  profile: Profile;
  onClimb?: () => void;
  onContact?: () => void;
};

export function HeroDeck({ dict, locale, profile, onClimb, onContact }: Props) {
  const headline = locale === "fr" ? profile.headlineFr : profile.headlineEn;

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
        {dict.hero.eyebrow}
      </p>
      <h1 className="mt-3 font-display text-4xl font-semibold leading-none tracking-wide text-[var(--ink)] md:text-6xl">
        ASSOUN
      </h1>
      <p className="mt-2 font-display text-base font-medium text-[var(--muted)] md:text-lg">
        Akomagni Kodjovi Rodrigue
      </p>
      <p className="mt-5 max-w-xl text-base font-medium leading-relaxed text-[var(--ink)] md:text-lg">
        {headline}
      </p>
      <div className="mt-8 flex flex-wrap gap-3">
        <button type="button" onClick={onClimb} className="btn-accent">
          {dict.hero.ctaPrimary}
        </button>
        <button
          type="button"
          onClick={onContact}
          className="inline-flex items-center rounded-full border border-[var(--card-border)] bg-[var(--card)] px-5 py-2.5 text-sm font-medium text-[var(--ink)]"
        >
          {dict.hero.ctaSecondary}
        </button>
      </div>
      <p className="mt-8 text-xs font-semibold uppercase tracking-[0.2em] text-[var(--muted)]">
        {dict.hero.scrollHint}
      </p>
    </div>
  );
}

export function AboutDeck({ dict, locale, profile }: Props) {
  const bio = locale === "fr" ? profile.bioFr : profile.bioEn;
  const objectives =
    locale === "fr" ? profile.objectivesFr : profile.objectivesEn;

  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
        {dict.world.about.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.world.about.title}
      </h2>
      <p className="mt-4 text-[15px] leading-relaxed text-[var(--ink)]">{bio}</p>
      <p className="mt-6 text-xs font-semibold uppercase tracking-wider text-[var(--accent)]">
        {dict.objectives.title}
      </p>
      <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
        {objectives}
      </p>
    </div>
  );
}

export function SkillsDeck({ dict }: { dict: Dictionary }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
        {dict.world.skills.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.world.skills.title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.world.skills.subtitle}
      </p>
    </div>
  );
}

export function VisionDeck({ dict }: { dict: Dictionary }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--accent)]">
        {dict.world.vision.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.world.vision.title}
      </h2>
      <p className="mt-4 text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.world.vision.subtitle}
      </p>
    </div>
  );
}

export function MsaDeck({ dict, profile }: { dict: Dictionary; profile: Profile }) {
  return (
    <div>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[#3b82c4]">
        {dict.world.msa.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.world.msa.title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
        {profile.msaTitle || dict.msa.label}. {dict.world.msa.subtitle}
      </p>
    </div>
  );
}
