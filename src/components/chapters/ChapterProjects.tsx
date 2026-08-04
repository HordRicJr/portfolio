"use client";

import { motion } from "framer-motion";
import { ExternalLink, Globe2 } from "lucide-react";
import { GitHubIcon } from "@/components/icons/BrandIcons";
import type { Dictionary, Locale } from "@/lib/i18n";

export type ProjectCard = {
  id: number;
  slug: string;
  title: string;
  shortFr?: string;
  shortEn?: string;
  short_fr?: string;
  short_en?: string;
  chapter: string;
  technologies: string;
  github: string | null;
  live: string | null;
  featured?: boolean | number | null;
};

type Props = {
  id: string;
  label: string;
  title: string;
  subtitle: string;
  projects: ProjectCard[];
  locale: Locale;
  dict: Dictionary;
  accent?: "africa" | "aviation" | "tech";
  embedded?: boolean;
};

function parseTech(raw: string): string[] {
  try {
    const parsed = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function ChapterProjects({
  id,
  label,
  title,
  subtitle,
  projects,
  locale,
  dict,
  embedded = false,
}: Props) {
  const Wrapper = embedded ? "div" : "section";

  return (
    <Wrapper id={embedded ? undefined : id} className={embedded ? "w-full" : "chapter-shell"}>
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        {subtitle}
      </p>

      {projects.length === 0 ? (
        <p className="mt-10 text-sm text-[var(--muted)]">...</p>
      ) : (
        <div className="mt-8 space-y-3">
          {projects.map((project, index) => {
            const short =
              locale === "fr"
                ? project.shortFr || project.short_fr || ""
                : project.shortEn || project.short_en || "";
            const tech = parseTech(project.technologies);
            return (
              <motion.article
                key={project.id}
                initial={{ opacity: 0, y: 18, rotate: -2.5 }}
                whileInView={{ opacity: 1, y: 0, rotate: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{
                  duration: 0.55,
                  delay: index * 0.06,
                  ease: [0.22, 1, 0.36, 1],
                }}
                className="origin-left rounded-none border-0 bg-transparent p-0 shadow-none"
              >
                <div className="mb-2 flex items-start justify-between gap-3">
                  <h3 className="font-display text-xl font-semibold text-[var(--ink)]">
                    {project.title}
                  </h3>
                  <Globe2
                    className="h-4 w-4 shrink-0 text-[var(--gold)]"
                    strokeWidth={1.75}
                  />
                </div>
                <p className="text-[15px] leading-relaxed text-[var(--muted)]">{short}</p>
                <p className="mt-3 text-[11px] font-semibold uppercase tracking-wider text-[var(--gold)]">
                  {dict.projects.tech}
                </p>
                <ul className="mt-2 flex flex-wrap gap-2">
                  {tech.map((t) => (
                    <li
                      key={t}
                      className="rounded-full border border-[var(--line)] px-2.5 py-0.5 text-xs text-[var(--muted)]"
                    >
                      {t}
                    </li>
                  ))}
                </ul>
                <div className="mt-4 flex gap-3">
                  {project.github ? (
                    <a
                      href={project.github}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--gold)] hover:text-[var(--gold-bright)]"
                    >
                      <GitHubIcon className="h-3.5 w-3.5" />
                      GitHub
                    </a>
                  ) : null}
                  {project.live ? (
                    <a
                      href={project.live}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--gold)] hover:text-[var(--gold-bright)]"
                    >
                      <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                      Live
                    </a>
                  ) : null}
                </div>
              </motion.article>
            );
          })}
        </div>
      )}
    </Wrapper>
  );
}
