"use client";

import {
  Code2,
  Cloud,
  Smartphone,
  Brain,
  Briefcase,
  Users,
} from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

const categoryIcons = [Smartphone, Code2, Cloud, Brain, Briefcase, Users];

type Props = {
  dict: Dictionary;
  embedded?: boolean;
};

export function SkillsSection({ dict, embedded }: Props) {
  const Wrapper = embedded ? "div" : "section";
  const allItems = dict.skills.categories.flatMap((c) => c.items).slice(0, 14);

  return (
    <Wrapper
      id={embedded ? undefined : "skills"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.skills.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.skills.title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.skills.subtitle}
      </p>

      <div className="skills-orbit mt-10" aria-hidden>
        <div className="skills-orbit__ring skills-orbit__ring--a">
          {allItems.slice(0, 7).map((item) => (
            <span key={item} className="skills-orbit__chip">
              {item}
            </span>
          ))}
        </div>
        <div className="skills-orbit__ring skills-orbit__ring--b">
          {allItems.slice(7).map((item) => (
            <span key={item} className="skills-orbit__chip">
              {item}
            </span>
          ))}
        </div>
        <div className="skills-orbit__hub">
          <Brain className="h-5 w-5 text-[var(--accent)]" strokeWidth={1.75} />
        </div>
      </div>

      <div className="mt-10 grid gap-4 sm:grid-cols-2">
        {dict.skills.categories.map((cat, i) => {
          const Icon = categoryIcons[i % categoryIcons.length];
          return (
            <article key={cat.title} className="mask-frame rounded-2xl p-5">
              <div className="mb-3 flex items-center gap-3">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full border border-[var(--card-border)] text-[var(--gold)]">
                  <Icon className="h-4 w-4" strokeWidth={1.5} />
                </div>
                <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                  {cat.title}
                </h3>
              </div>
              <ul className="flex flex-wrap gap-2">
                {cat.items.map((item) => (
                  <li
                    key={item}
                    className="rounded-full border border-[var(--card-border)] bg-[var(--card)] px-3 py-1 text-xs font-medium text-[var(--ink)]"
                  >
                    {item}
                  </li>
                ))}
              </ul>
            </article>
          );
        })}
      </div>
    </Wrapper>
  );
}
