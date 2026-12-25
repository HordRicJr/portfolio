"use client";

import Link from "next/link";
import { useState } from "react";
import { Cloth } from "@/components/cloth/Cloth";
import type { Domain } from "@/content/types";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import type { Project } from "@/lib/site";

export type ProjectCard = Pick<Project, "slug" | "title" | "short" | "motif" | "domains" | "award">;

const FILTERS = ["all", "ai", "backend", "aviation", "mobile"] as const;
const FEATURED = 4;

type Props = { locale: Locale; copy: Dictionary["projects"]; projects: ProjectCard[] };

export function Projects({ locale, copy, projects }: Props) {
  const [filter, setFilter] = useState<Domain | "all">("all");
  const visible = filter === "all" ? projects : projects.filter((p) => p.domains.includes(filter));
  const featured = filter === "all" ? visible.slice(0, FEATURED) : [];
  const folded = visible.slice(featured.length);

  return (
    <section className="section wrap" id="projects" aria-labelledby="projects-title">
      <div className="section__head">
        <h2 id="projects-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <div className="filters" role="group" aria-label={copy.filterLabel}>
        {FILTERS.map((id) => (
          <button key={id} type="button" aria-pressed={filter === id} onClick={() => setFilter(id)}>
            {copy[id]}
          </button>
        ))}
        <span className="filters__count" role="status">
          {visible.length} {copy.count}
        </span>
      </div>
      {featured.length > 0 ? (
        <ul className="pagnes">
          {featured.map((project) => (
            <li key={project.slug}>
              <Link className="pagne" href={localePath(locale, `/projects/${project.slug}`)}>
                <Cloth motif={project.motif} id={`f-${project.slug}`} size={132} className="pagne__cloth" />
                <span className="label pagne__label">
                  <strong>{project.title}</strong>
                  <span>{project.short[locale]}</span>
                  {project.award ? <em>{project.award[locale]}</em> : null}
                </span>
              </Link>
            </li>
          ))}
        </ul>
      ) : null}
      <ul className="folds">
        {folded.map((project) => (
          <li key={project.slug}>
            <Fold locale={locale} project={project} />
          </li>
        ))}
      </ul>
    </section>
  );
}

/** A folded cloth on the pile. It opens a little when pointed at. */
export function Fold({ locale, project, note }: { locale: Locale; project: ProjectCard; note?: string }) {
  return (
    <Link className="fold" href={localePath(locale, `/projects/${project.slug}`)}>
      <Cloth motif={project.motif} id={`p-${project.slug}`} size={104} className="fold__cloth" />
      <span className="label fold__label">
        {note ? <small>{note}</small> : null}
        <strong>{project.title}</strong>
        <span>{project.short[locale]}</span>
      </span>
    </Link>
  );
}
