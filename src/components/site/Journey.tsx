import { AWARDS, EDUCATION, EXPERIENCE, VOLUNTEERING } from "@/content/profile";
import { formatPartialDate, formatPeriod } from "@/lib/dates";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Step } from "@/lib/climb";
import { Climb } from "./Climb";
import { More } from "./More";

/** Awards that a phone shows before "see the others". */
const AWARDS_FIRST = 4;

type Props = { locale: Locale; copy: Dictionary["journey"]; steps: Step[] };

/** "depuis octobre 2026", for the middle of a sentence. */
function since(start: string, locale: Locale) {
  const period = formatPeriod(start, "now", locale);
  return period[0].toLowerCase() + period.slice(1);
}

export function Journey({ locale, copy, steps }: Props) {
  return (
    <section className="section wrap" id="journey" aria-labelledby="journey-title">
      <div className="section__head">
        <h2 id="journey-title">{copy.title}</h2>
        <p>{copy.intro}</p>
      </div>
      <Climb locale={locale} copy={copy} steps={steps} />
      <div className="journey">
        <div className="journey__main">
          <h3>{copy.experience}</h3>
          {EXPERIENCE.map((job) => (
            <article className="job" key={job.org}>
              <h4>{job.role[locale]}</h4>
              <p className="meta">
                {job.org}, {since(job.start, locale)}
              </p>
              <More label={copy.duties} less={copy.less} about={job.role[locale]}>
                <ul className="bullets more__rest">
                  {job.points[locale].map((point) => (
                    <li key={point}>{point}</li>
                  ))}
                </ul>
              </More>
            </article>
          ))}
          <h3>{copy.education}</h3>
          <article className="job">
            <h4>{EDUCATION.degree[locale]}</h4>
            <p className="meta">
              {EDUCATION.org[locale]}, {since(EDUCATION.start, locale)}
            </p>
          </article>
          <h3>{copy.volunteering}</h3>
          <ul className="awards">
            {VOLUNTEERING.map(({ role, period }) => (
              <li key={role.en}>
                <strong>{role[locale]}</strong>
                <span className="meta">{period[locale]}</span>
              </li>
            ))}
          </ul>
        </div>
        <div className="journey__side">
          <h3>{copy.awards}</h3>
          <More label={copy.otherAwards.replace("{n}", String(AWARDS.length - AWARDS_FIRST))} less={copy.less}>
            <ul className="awards">
              {AWARDS.map((award, i) => (
                <li key={award.title.en} className={i >= AWARDS_FIRST ? "more__rest" : undefined}>
                  <strong>{award.title[locale]}</strong>
                  <span>{award.detail[locale]}</span>
                  <span className="meta">{formatPartialDate(award.date, locale)}</span>
                </li>
              ))}
            </ul>
          </More>
        </div>
      </div>
    </section>
  );
}
