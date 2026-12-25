import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Contact } from "@/components/site/Contact";
import { Events } from "@/components/site/Events";
import { Flight } from "@/components/site/Flight";
import { Hero } from "@/components/site/Hero";
import { Journey } from "@/components/site/Journey";
import { NameCloth } from "@/components/site/NameCloth";
import { Projects } from "@/components/site/Projects";
import { Proofs } from "@/components/site/Proofs";
import { Skills } from "@/components/site/Skills";
import { Wishes } from "@/components/site/Wishes";
import { AWARDS, EDUCATION, EXPERIENCE, PERSON, SKILLS } from "@/content/profile";
import { climbSteps } from "@/lib/climb";
import { feastAt, feastKey } from "@/lib/feasts";
import { getDictionary, isLocale, localePath } from "@/lib/i18n";
import { pageMetadata } from "@/lib/metadata";
import { loadSite } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";
import { linkSkills } from "@/lib/skills";

type Props = { params: Promise<{ lang: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  return pageMetadata(lang, "/", { description: getDictionary(lang).meta.description });
}

export default async function HomePage({ params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);
  const site = await loadSite();
  const now = new Date();
  const today = now.toISOString().slice(0, 10);
  const feast = feastAt(now);

  const stops = [
    { id: "content", label: dict.flight.takeoff },
    { id: "projects", label: dict.nav.projects },
    { id: "cloth", label: dict.nav.cloth },
    { id: "skills", label: dict.nav.skills },
    { id: "journey", label: dict.nav.journey },
    { id: "events", label: dict.nav.events },
    { id: "contact", label: dict.nav.contact },
  ];

  const person = {
    "@context": "https://schema.org",
    "@type": "Person",
    name: `${PERSON.givenNames} ${PERSON.familyName}`,
    alternateName: "ASSOUN Rodrigue",
    url: SITE_URL + localePath(lang),
    image: new URL(site.profile.photoUrl, SITE_URL).href,
    jobTitle: site.profile.headline[lang],
    description: site.profile.bio[lang],
    address: { "@type": "PostalAddress", addressLocality: "Lomé", addressCountry: "TG" },
    affiliation: EXPERIENCE.map(({ org }) => ({ "@type": "Organization", name: org })),
    alumniOf: { "@type": "CollegeOrUniversity", name: EDUCATION.org[lang] },
    award: AWARDS.map(({ title }) => title[lang]),
    knowsAbout: SKILLS.flatMap(({ items }) => items.map(({ name }) => name)),
    sameAs: [site.profile.linkedin, site.profile.github, site.profile.msaProfile],
  };

  return (
    <>
      <script
        type="application/ld+json"
        // "<" is escaped so that text from the database cannot close the script.
        dangerouslySetInnerHTML={{ __html: JSON.stringify(person).replace(/</g, "\\u003c") }}
      />
      <Flight label={dict.flight.label} stops={stops} />
      <Wishes locale={lang} copy={dict.wishes} initial={feast && feastKey(feast)} />
      <Hero locale={lang} dict={dict} profile={site.profile} />
      <Projects
        locale={lang}
        copy={dict.projects}
        projects={site.projects.map(({ slug, title, short, motif, domains, award }) => ({
          slug,
          title,
          short,
          motif,
          domains,
          award,
        }))}
      />
      <NameCloth copy={dict.nameCloth} ownerName={`${PERSON.familyName} ${PERSON.givenNames}`} />
      <Skills locale={lang} copy={dict.skills} groups={linkSkills(SKILLS, site.projects)} />
      <Journey
        locale={lang}
        copy={dict.journey}
        steps={climbSteps(site.projects, site.events, AWARDS, today)}
      />
      <Events locale={lang} copy={dict.events} events={site.events} today={today} />
      <Proofs
        locale={lang}
        copy={dict.proofs}
        moments={site.moments}
        certifications={site.certifications}
      />
      <Contact locale={lang} dict={dict} profile={site.profile} />
    </>
  );
}
