"use client";

import { Feather, Palette, Trophy, BookOpen, Scale, PenLine } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

const icons = [Trophy, Palette, PenLine, Scale, BookOpen, Feather];

type Props = {
  dict: Dictionary;
  embedded?: boolean;
};

export function ChapterArt({ dict, embedded }: Props) {
  const Wrapper = embedded ? "div" : "section";

  return (
    <Wrapper id={embedded ? undefined : "art"} className={embedded ? "w-full" : "chapter-shell"}>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.chapters.art.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.chapters.art.title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.chapters.art.subtitle}
      </p>

      <div className="mt-8 grid gap-3">
        {dict.art.items.map((item, i) => {
          const Icon = icons[i % icons.length];
          return (
            <article key={item.title} className="mask-frame flex gap-4 rounded-2xl p-5">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--card-border)] text-[var(--gold)]">
                <Icon className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div>
                <h3 className="font-display text-lg font-semibold text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-[15px] leading-relaxed text-[var(--muted)]">
                  {item.text}
                </p>
              </div>
            </article>
          );
        })}
      </div>
    </Wrapper>
  );
}
