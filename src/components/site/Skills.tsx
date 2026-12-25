"use client";

import Link from "next/link";
import { useState } from "react";
import { Cloth } from "@/components/cloth/Cloth";
import { AI_TOOLS } from "@/content/profile";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import type { SkillGroup } from "@/lib/skills";

type Props = { locale: Locale; copy: Dictionary["skills"]; groups: SkillGroup[] };

export function Skills({ locale, copy, groups }: Props) {
  const firstProven = groups.flatMap((g) => g.items).find((s) => s.projects.length > 0);
  const [selected, setSelected] = useState(firstProven?.name);

  return (
    <section className="section wrap" id="skills" aria-labelledby="skills-title">
      <div className="section__head">
        <h2 id="skills-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <div className="skills">
        {groups.map((group) => {
          const active = group.items.find((s) => s.name === selected && s.projects.length > 0);
          return (
            <div className="skills__group" key={group.title.en}>
              <h3>{group.title[locale]}</h3>
              <div>
                <ul className="skills__list">
                  {group.items.map((skill) => (
                    <li key={skill.name}>
                      {skill.projects.length > 0 ? (
                        <button
                          type="button"
                          aria-pressed={skill === active}
                          onClick={() => setSelected(skill.name)}
                        >
                          {skill.name}
                        </button>
                      ) : (
                        skill.name
                      )}
                    </li>
                  ))}
                </ul>
                <div role="status">
                  {active ? (
                    <div className="proof">
                      <p>
                        {copy.usedIn}
                        <span className="sr-only"> ({active.name})</span>
                      </p>
                      <ul>
                        {active.projects.map((project) => (
                          <li key={project.slug}>
                            <Link href={localePath(locale, `/projects/${project.slug}`)}>
                              <Cloth motif={project.motif} id={`s-${project.slug}`} size={52} className="proof__cloth" />
                              {project.title}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  ) : null}
                </div>
              </div>
            </div>
          );
        })}
        <div className="skills__group">
          <h3>{copy.aiTools}</h3>
          <ul className="skills__list">
            {AI_TOOLS.map((tool) => (
              <li key={tool}>{tool}</li>
            ))}
          </ul>
        </div>
        <div className="skills__group">
          <h3>{copy.languages}</h3>
          <p>{copy.languagesText}</p>
        </div>
      </div>
    </section>
  );
}
