import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Cloth } from "@/components/cloth/Cloth";
import { Fold } from "@/components/site/Projects";
import { formatPeriod } from "@/lib/dates";
import { getDictionary, isLocale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { loadSite } from "@/lib/site";

type Props = { params: Promise<{ lang: string; slug: string }> };

export async function generateStaticParams() {
  const { projects } = await loadSite();
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang, slug } = await params;
  const project = (await loadSite()).projects.find((p) => p.slug === slug);
  if (!isLocale(lang) || !project) return {};
  return pageMetadata(lang, `/projects/${slug}`, {
    title: project.title,
    description: project.short[lang],
  });
}

export default async function ProjectPage({ params }: Props) {
  const { lang, slug } = await params;
  if (!isLocale(lang)) notFound();
  const { projects } = await loadSite();
  const index = projects.findIndex((p) => p.slug === slug);
  if (index < 0) notFound();

  const project = projects[index];
  const next = projects[(index + 1) % projects.length];
  const { projects: copy } = getDictionary(lang);
  const period = project.start ? formatPeriod(project.start, project.end, lang) : project.dateLabel;

  return (
    <article id="content" tabIndex={-1}>
      <header className="project-head">
        <Cloth motif={project.motif} id="head" size={168} className="project-head__cloth" />
        <div className="wrap">
          <div className="label project-head__label">
            <h1>{project.title}</h1>
            <p>{project.short[lang]}</p>
          </div>
        </div>
      </header>
      <div className="wrap project">
        <div>
          <h2>{copy.work}</h2>
          <ul className="bullets">
            {project.points[lang].map((point) => (
              <li key={point}>{point}</li>
            ))}
          </ul>
          <p className="project__back">
            <Link className="link" href={localePath(lang, "/#projects")}>
              {copy.back}
            </Link>
          </p>
        </div>
        <dl className="facts">
          {project.award ? (
            <div>
              <dt>{copy.award}</dt>
              <dd>{project.award[lang]}</dd>
            </div>
          ) : null}
          {period ? (
            <div>
              <dt>{copy.period}</dt>
              <dd>{period}</dd>
            </div>
          ) : null}
          {project.technologies.length > 0 ? (
            <div>
              <dt>{copy.stack}</dt>
              <dd>{project.technologies.join(", ")}</dd>
            </div>
          ) : null}
          {project.github || project.live ? (
            <div>
              <dt>{copy.links}</dt>
              {project.live ? (
                <dd>
                  <a className="link" href={project.live}>
                    {copy.site}
                  </a>
                </dd>
              ) : null}
              {project.github ? (
                <dd>
                  <a className="link" href={project.github}>
                    {copy.code}
                  </a>
                </dd>
              ) : null}
            </div>
          ) : null}
          {project.motifNote ? (
            <div>
              <dt>{copy.motif}</dt>
              <dd>{project.motifNote[lang]}</dd>
            </div>
          ) : null}
        </dl>
      </div>
      <div className="project-next">
        <Fold locale={lang} project={next} note={copy.next} />
      </div>
    </article>
  );
}
