import { eq, inArray } from "drizzle-orm";
import { EVENTS, RETIRED_EVENT_SLUGS } from "../../content/events";
import { PERSON } from "../../content/profile";
import { PROJECTS } from "../../content/projects";
import type { Database } from "./index";
import { events, profile, projects } from "./schema";

const projectRows = PROJECTS.map((p, i) => ({
  slug: p.slug,
  title: p.title,
  shortFr: p.short.fr,
  shortEn: p.short.en,
  longFr: p.points.fr.join("\n"),
  longEn: p.points.en.join("\n"),
  chapter: p.chapter,
  category: p.category,
  technologies: JSON.stringify(p.technologies),
  github: p.github ?? null,
  live: p.live ?? null,
  featured: p.featured ?? false,
  sortOrder: i + 1,
}));

const eventRows = EVENTS.map((e) => ({
  slug: e.slug,
  titleFr: e.title.fr,
  titleEn: e.title.en,
  descFr: e.desc.fr,
  descEn: e.desc.en,
  location: e.location ?? null,
  startsAt: e.startsAt,
  endsAt: e.endsAt ?? null,
  url: e.url ?? null,
}));

const profileRow = {
  fullName: `${PERSON.familyName} ${PERSON.givenNames}`,
  headlineFr: PERSON.headline.fr,
  headlineEn: PERSON.headline.en,
  bioFr: PERSON.bio.fr,
  bioEn: PERSON.bio.en,
  objectivesFr: PERSON.objectives.fr,
  objectivesEn: PERSON.objectives.en,
  email: PERSON.email,
  linkedin: PERSON.linkedin,
  github: PERSON.github,
  msaProfile: PERSON.msaProfile,
  cvPdfUrl: PERSON.cvPdf.fr,
  cvPdfUrlFr: PERSON.cvPdf.fr,
  cvPdfUrlEn: PERSON.cvPdf.en,
};

function changedFields(wanted: Record<string, unknown>, current: Record<string, unknown>) {
  return Object.keys(wanted).filter((key) => (wanted[key] ?? null) !== (current[key] ?? null));
}

/**
 * Copies src/content into the profile, projects and events tables, matching on
 * the slug. Rows added from the admin are left alone, and bookings, slots,
 * certifications and moments are never touched. Without `apply` it only
 * reports what would change. `keepCv` leaves the résumé links as they are.
 */
export async function syncContent(
  db: Database,
  apply: boolean,
  { keepCv = false } = {},
): Promise<string[]> {
  const now = new Date().toISOString();
  const report: string[] = [];

  const [person] = await db.select().from(profile).limit(1);
  if (!person) {
    report.push("+ profile");
    if (apply) {
      await db.insert(profile).values({ ...profileRow, photoUrl: PERSON.photoUrl, location: "Lomé, Togo", updatedAt: now });
    }
  } else {
    const wanted = keepCv
      ? { ...profileRow, cvPdfUrl: person.cvPdfUrl, cvPdfUrlFr: person.cvPdfUrlFr, cvPdfUrlEn: person.cvPdfUrlEn }
      : profileRow;
    const changed = changedFields(wanted, person);
    if (changed.length > 0) {
      report.push(`~ profile: ${changed.join(", ")}`);
      if (apply) await db.update(profile).set({ ...wanted, updatedAt: now }).where(eq(profile.id, person.id));
    }
  }

  const currentProjects = new Map((await db.select().from(projects)).map((row) => [row.slug, row]));
  for (const row of projectRows) {
    const current = currentProjects.get(row.slug);
    if (!current) {
      report.push(`+ project ${row.slug}`);
      if (apply) await db.insert(projects).values({ ...row, createdAt: now });
      continue;
    }
    const changed = changedFields(row, current);
    if (changed.length === 0) continue;
    report.push(`~ project ${row.slug}: ${changed.join(", ")}`);
    if (apply) await db.update(projects).set(row).where(eq(projects.id, current.id));
  }

  const currentEvents = new Map((await db.select().from(events)).map((row) => [row.slug, row]));
  for (const row of eventRows) {
    const current = currentEvents.get(row.slug);
    if (!current) {
      report.push(`+ event ${row.slug}`);
      if (apply) await db.insert(events).values({ ...row, createdAt: now });
      continue;
    }
    const changed = changedFields(row, current);
    if (changed.length === 0) continue;
    report.push(`~ event ${row.slug}: ${changed.join(", ")}`);
    if (apply) await db.update(events).set(row).where(eq(events.id, current.id));
  }

  const retired = RETIRED_EVENT_SLUGS.filter((slug) => currentEvents.get(slug)?.published);
  if (retired.length > 0) {
    report.push(...retired.map((slug) => `- event ${slug}: hidden, now listed as an award`));
    if (apply) await db.update(events).set({ published: false }).where(inArray(events.slug, retired));
  }
  return report;
}
