"use client";

import { motion } from "framer-motion";
import { Users, GraduationCap, Building2, Flag, HeartHandshake } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

const icons = [Flag, GraduationCap, Building2, Users, HeartHandshake];

type Props = {
  dict: Dictionary;
  embedded?: boolean;
};

export function LeadershipSection({ dict, embedded }: Props) {
  const Wrapper = embedded ? "div" : "section";

  return (
    <Wrapper
      id={embedded ? undefined : "leadership"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.leadership.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.leadership.title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.leadership.subtitle}
      </p>

      <div className="mt-8 grid gap-3">
        {dict.leadership.items.map((item, i) => {
          const Icon = icons[i % icons.length];
          return (
            <motion.article
              key={item.title}
              initial={{ opacity: 0, y: 16, rotate: -2 }}
              whileInView={{ opacity: 1, y: 0, rotate: 0 }}
              viewport={{ once: true, amount: 0.2 }}
              transition={{
                duration: 0.5,
                delay: i * 0.05,
                ease: [0.22, 1, 0.36, 1],
              }}
              className="mask-frame flex origin-left gap-4 rounded-2xl p-5"
            >
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-[var(--card-border)] text-[var(--gold)]">
                <Icon className="h-5 w-5" strokeWidth={1.5} />
              </div>
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[var(--gold)]">
                  {item.role}
                </p>
                <h3 className="mt-1 font-display text-lg font-semibold text-[var(--ink)]">
                  {item.title}
                </h3>
                <p className="mt-1 text-xs text-[var(--muted)]">{item.period}</p>
                <p className="mt-2 text-[15px] leading-relaxed text-[var(--muted)]">
                  {item.text}
                </p>
              </div>
            </motion.article>
          );
        })}
      </div>
    </Wrapper>
  );
}
