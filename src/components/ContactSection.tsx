"use client";

import { Mail, BadgeCheck, Target } from "lucide-react";
import { GitHubIcon, LinkedInIcon } from "@/components/icons/BrandIcons";
import type { Dictionary, Locale } from "@/lib/i18n";

type Profile = {
  email: string;
  linkedin: string | null;
  github: string | null;
  msaProfile: string | null;
  bioFr: string;
  bioEn: string;
  objectivesFr: string;
  objectivesEn: string;
};

type Props = {
  dict: Dictionary;
  locale: Locale;
  profile: Profile;
  embedded?: boolean;
};

export function ContactSection({ dict, locale, profile, embedded }: Props) {
  const bio = locale === "fr" ? profile.bioFr : profile.bioEn;
  const objectives =
    locale === "fr" ? profile.objectivesFr : profile.objectivesEn;

  const links = [
    {
      href: `mailto:${profile.email}`,
      label: dict.contact.email,
      icon: Mail,
      text: profile.email,
    },
    {
      href: profile.linkedin || "#",
      label: dict.contact.linkedin,
      icon: LinkedInIcon,
      text: "linkedin.com/in/hordric",
    },
    {
      href: profile.github || "#",
      label: dict.contact.github,
      icon: GitHubIcon,
      text: "github.com/HordRicJr",
    },
    {
      href: profile.msaProfile || "#",
      label: dict.contact.msa,
      icon: BadgeCheck,
      text: "MSA Senior profile",
    },
  ];

  const Wrapper = embedded ? "div" : "section";

  return (
    <Wrapper
      id={embedded ? undefined : "contact"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <div className="contact-runway mb-8" aria-hidden>
        <span className="contact-runway__light contact-runway__light--red" />
        <span className="contact-runway__strip" />
        <span className="contact-runway__light contact-runway__light--green" />
        <span className="contact-runway__label">{dict.contact.runway}</span>
      </div>

      <div className="grid gap-10 md:grid-cols-1">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
            {dict.nav.contact}
          </p>
          <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
            {dict.contact.title}
          </h2>
          <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
            {dict.contact.subtitle}
          </p>

          <p className="mt-6 text-[11px] font-semibold uppercase tracking-[0.18em] text-[var(--muted)]">
            {dict.contact.pillarsLabel}
          </p>
          <div className="mt-3 flex flex-wrap gap-2">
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

          <p className="mt-6 text-[15px] leading-relaxed text-[var(--ink)]">
            {bio}
          </p>
          <div className="mt-8">
            <h3 className="inline-flex items-center gap-2 text-sm font-semibold uppercase tracking-wider text-[var(--gold)]">
              <Target className="h-4 w-4" strokeWidth={1.75} />
              {dict.objectives.title}
            </h3>
            <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
              {objectives}
            </p>
          </div>
        </div>
        <ul className="space-y-3">
          {links.map((link) => (
            <li key={link.label}>
              <a
                href={link.href}
                target={link.href.startsWith("mailto:") ? undefined : "_blank"}
                rel="noreferrer"
                className="flex items-center gap-4 border-b border-[var(--line)] py-3 transition hover:opacity-80"
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-full border border-[var(--card-border)] text-[var(--gold)]">
                  <link.icon className="h-5 w-5" />
                </span>
                <span>
                  <span className="block text-xs font-semibold uppercase tracking-wider text-[var(--muted)]">
                    {link.label}
                  </span>
                  <span className="text-sm font-medium text-[var(--ink)]">
                    {link.text}
                  </span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </Wrapper>
  );
}
