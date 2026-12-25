import { cache } from "react";
import { asc, desc, eq } from "drizzle-orm";
import { readyDb } from "@/lib/db";
import { certifications, events, moments, profile, projects } from "@/lib/db/schema";
import { EVENTS, RETIRED_EVENT_SLUGS } from "@/content/events";
import { PERSON } from "@/content/profile";
import { PROJECTS, PROJECT_BY_SLUG } from "@/content/projects";
import type { Domain, PartialDate, Text } from "@/content/types";
import type { MotifName } from "@/components/cloth/wax";
import { isImageFile } from "@/lib/certMedia";
import { storedPath } from "@/lib/storedPath";

export type Project = {
  slug: string;
  title: string;
  short: Text;
  points: { fr: string[]; en: string[] };
  technologies: string[];
  motif: MotifName;
  motifNote: Text | null;
  domains: Domain[];
  start: PartialDate | null;
  end: PartialDate | "now" | null;
  /** Free-form date typed in the admin, when there is no structured one. */
  dateLabel: string | null;
  award: Text | null;
  github: string | null;
  live: string | null;
};

export type SiteEvent = {
  slug: string;
  title: Text;
  desc: Text;
  location: string | null;
  startsAt: PartialDate;
  endsAt: PartialDate | null;
  url: string | null;
};

/** A photo or a certificate that opens in the viewer. */
export type Proof = {
  id: string;
  title: Text;
  caption: Text | null;
  meta: string;
  src: string;
  isImage: boolean;
  /** Picture of the first sheet of a stored PDF. */
  cover: string | null;
};

export type SiteData = {
  profile: {
    headline: Text;
    bio: Text;
    email: string;
    linkedin: string;
    github: string;
    msaProfile: string;
    photoUrl: string;
    cvPdf: Text;
  };
  projects: Project[];
  events: SiteEvent[];
  certifications: Proof[];
  moments: Proof[];
};

function parseList(raw: string): string[] {
  try {
    const parsed: unknown = JSON.parse(raw || "[]");
    return Array.isArray(parsed) ? parsed.filter((t) => typeof t === "string") : [];
  } catch {
    return [];
  }
}

const lines = (text: string) =>
  text.split("\n").map((line) => line.trim()).filter(Boolean);

/** Best guess for projects added from the admin, which has no domain field. */
function guessDomains(row: typeof projects.$inferSelect): Domain[] {
  const found = new Set<Domain>();
  if (row.chapter === "aviation") found.add("aviation");
  if (row.category === "ai" || row.category === "backend" || row.category === "mobile") {
    found.add(row.category);
  }
  return [...found];
}

function projectFromRow(row: typeof projects.$inferSelect): Project {
  const known = PROJECT_BY_SLUG.get(row.slug);
  return {
    slug: row.slug,
    title: row.title,
    short: { fr: row.shortFr, en: row.shortEn },
    points: { fr: lines(row.longFr), en: lines(row.longEn) },
    technologies: parseList(row.technologies),
    motif: known?.motif ?? "seed",
    motifNote: known?.motifNote ?? null,
    domains: known?.domains ?? guessDomains(row),
    start: known?.start ?? null,
    end: known?.end ?? null,
    dateLabel: row.dateLabel,
    award: known?.award ?? null,
    github: row.github,
    live: row.live,
  };
}

export function fallbackSite(): SiteData {
  return {
    profile: {
      headline: PERSON.headline,
      bio: PERSON.bio,
      email: PERSON.email,
      linkedin: PERSON.linkedin,
      github: PERSON.github,
      msaProfile: PERSON.msaProfile,
      photoUrl: PERSON.photoUrl,
      cvPdf: PERSON.cvPdf,
    },
    projects: PROJECTS.map((p) => ({
      ...p,
      end: p.end ?? null,
      dateLabel: null,
      award: p.award ?? null,
      github: p.github ?? null,
      live: p.live ?? null,
    })),
    events: EVENTS.map((e) => ({
      ...e,
      location: e.location ?? null,
      endsAt: e.endsAt ?? null,
      url: e.url ?? null,
    })),
    certifications: [],
    moments: [],
  };
}

/** Everything the public site shows. Falls back to src/content without a database. */
export const loadSite = cache(async (): Promise<SiteData> => {
  const fallback = fallbackSite();
  try {
    const db = await readyDb();
    const [profileRows, projectRows, eventRows, certRows, momentRows] = await Promise.all([
      db.select().from(profile).limit(1),
      db.select().from(projects).orderBy(asc(projects.sortOrder), asc(projects.id)),
      db.select().from(events).where(eq(events.published, true)).orderBy(desc(events.startsAt)),
      db.select().from(certifications).orderBy(asc(certifications.sortOrder), asc(certifications.id)),
      db.select().from(moments).where(eq(moments.published, true)).orderBy(asc(moments.sortOrder), desc(moments.id)),
    ]);
    const row = profileRows[0];
    // An empty table means a database that was never filled, not an empty portfolio.
    if (!row && projectRows.length === 0) return fallback;

    return {
      profile: row
        ? {
            headline: { fr: row.headlineFr, en: row.headlineEn },
            bio: { fr: row.bioFr, en: row.bioEn },
            email: row.email,
            linkedin: row.linkedin || PERSON.linkedin,
            github: row.github || PERSON.github,
            msaProfile: row.msaProfile || PERSON.msaProfile,
            photoUrl: row.photoUrl || PERSON.photoUrl,
            cvPdf: {
              fr: row.cvPdfUrlFr || row.cvPdfUrl || PERSON.cvPdf.fr,
              en: row.cvPdfUrlEn || PERSON.cvPdf.en,
            },
          }
        : fallback.profile,
      projects: projectRows.filter((p) => !p.isPrivate).map(projectFromRow),
      events: eventRows
        .filter((e) => !RETIRED_EVENT_SLUGS.includes(e.slug))
        .map((e) => ({
          slug: e.slug,
          title: { fr: e.titleFr, en: e.titleEn },
          desc: { fr: e.descFr, en: e.descEn },
          location: e.location,
          startsAt: e.startsAt,
          endsAt: e.endsAt,
          url: e.url,
        })),
      certifications: certRows.map((c) => ({
        id: `cert-${c.id}`,
        title: { fr: c.titleFr, en: c.titleEn },
        caption: null,
        meta: [c.issuer, c.year].filter(Boolean).join(", "),
        src: c.fileUrl,
        isImage: isImageFile({ url: storedPath(c.fileUrl) }),
        cover: /^\/api\/files\?path=certs.+\.pdf$/i.test(c.fileUrl) ? c.fileUrl.replace("files?", "files/cover?") : null,
      })),
      moments: momentRows.map((m) => ({
        id: `moment-${m.id}`,
        title: { fr: m.titleFr, en: m.titleEn },
        caption: { fr: m.captionFr ?? "", en: m.captionEn ?? "" },
        meta: m.location ?? "",
        src: m.imageUrl,
        isImage: true,
        cover: null,
      })),
    };
  } catch (err) {
    console.error("[site] database unavailable, serving src/content", err);
    return fallback;
  }
});
