import { asc, eq } from "drizzle-orm";
import { PortfolioExperience } from "@/components/PortfolioExperience";
import { readyDb } from "@/lib/db";
import {
  profile,
  projects,
  events,
  appointmentSlots,
  certifications,
} from "@/lib/db/schema";
import { CV_EN, CV_FR } from "@/lib/cv-content";

export const dynamic = "force-dynamic";

/** Remove em dashes from public copy. */
function cleanText(value: string | null | undefined): string {
  if (!value) return "";
  return value
    .replace(/\u2014/g, ",")
    .replace(/\s+,/g, ",")
    .replace(/,\s*,/g, ",");
}

function mapProject(row: typeof projects.$inferSelect) {
  const technologies =
    row.slug === "ijeaf"
      ? JSON.stringify([
          "Flutter",
          "FastAPI",
          "Spring Boot",
          "CEO",
          "Product Management",
        ])
      : row.technologies;

  return {
    id: row.id,
    slug: row.slug,
    title: cleanText(row.title),
    shortFr: cleanText(row.shortFr),
    shortEn: cleanText(row.shortEn),
    chapter: row.chapter,
    technologies,
    github: row.github,
    live: row.slug === "ijeaf" ? "https://ijeaf.africa" : row.live,
    featured: Boolean(row.featured),
  };
}

function mapEvent(row: typeof events.$inferSelect) {
  return {
    ...row,
    titleFr: cleanText(row.titleFr),
    titleEn: cleanText(row.titleEn),
    descFr: cleanText(row.descFr),
    descEn: cleanText(row.descEn),
    location: row.location ? cleanText(row.location) : row.location,
  };
}

async function loadData() {
  try {
    const db = await readyDb();
    const [profileRow] = await db.select().from(profile).limit(1);
    const projectRows = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder));
    const eventRows = await db
      .select()
      .from(events)
      .orderBy(asc(events.startsAt));
    const slotRows = await db
      .select()
      .from(appointmentSlots)
      .where(eq(appointmentSlots.available, true))
      .orderBy(asc(appointmentSlots.startsAt));
    const certificationRows = await db
      .select()
      .from(certifications)
      .orderBy(asc(certifications.sortOrder), asc(certifications.id));

    return {
      profileRow,
      projectRows: projectRows.map(mapProject),
      eventRows: eventRows.map(mapEvent),
      slotRows,
      certificationRows,
    };
  } catch (err) {
    console.error("DB load failed, run npm run db:seed", err);
    return {
      profileRow: null,
      projectRows: [],
      eventRows: [],
      slotRows: [],
      certificationRows: [],
    };
  }
}

const fallbackProfile = {
  fullName: "ASSOUN",
  headlineFr:
    "CEO IJEAF · Product builder à l’intersection Afrique, aviation et IA · MSA Senior",
  headlineEn:
    "CEO IJEAF · Product builder at the intersection of Africa, aviation & AI · MSA Senior",
  bioFr:
    "Je relie Made in Africa, aviation et intelligence artificielle en produits et en communautés, pour faire décoller des solutions africaines utiles, scalables et portées par les talents locaux.",
  bioEn:
    "I connect Made in Africa, aviation, and artificial intelligence through products and communities, to help take off African solutions that are useful, scalable, and powered by local talent.",
  objectivesFr:
    "Scaler IJEAF et le Made in Africa · Aviation & IA · Leadership communautés tech · Agenda 2063",
  objectivesEn:
    "Scale IJEAF and Made in Africa · Aviation & AI · Tech community leadership · Agenda 2063",
  email: "assounrodrigue5@gmail.com",
  linkedin: "https://www.linkedin.com/in/hordric/",
  github: "https://github.com/HordRicJr",
  msaProfile:
    "https://mvp.microsoft.com/fr-FR/studentambassadors/profile/75b4a989-90ea-4a16-8fce-0ccb4bbefe04",
  msaTitle: "MSA Senior",
  photoUrl: "/images/profile.jpg",
  cvFr: CV_FR,
  cvEn: CV_EN,
  cvPdfUrl: null,
  cvPdfUrlFr: null,
  cvPdfUrlEn: null,
};

export default async function HomePage() {
  const { profileRow, projectRows, eventRows, slotRows, certificationRows } =
    await loadData();

  const profile = {
    ...(profileRow ?? fallbackProfile),
    fullName: "ASSOUN",
    headlineFr:
      "CEO IJEAF · Product builder à l’intersection Afrique, aviation et IA · MSA Senior",
    headlineEn:
      "CEO IJEAF · Product builder at the intersection of Africa, aviation & AI · MSA Senior",
    msaTitle: "MSA Senior",
    bioFr: cleanText(profileRow?.bioFr ?? fallbackProfile.bioFr),
    bioEn: cleanText(profileRow?.bioEn ?? fallbackProfile.bioEn),
    objectivesFr: cleanText(
      profileRow?.objectivesFr ?? fallbackProfile.objectivesFr
    ),
    objectivesEn: cleanText(
      profileRow?.objectivesEn ?? fallbackProfile.objectivesEn
    ),
  };

  return (
    <PortfolioExperience
      profile={profile}
      projects={projectRows}
      events={eventRows}
      certifications={certificationRows}
    />
  );
}
