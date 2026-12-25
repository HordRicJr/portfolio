import { slugFor, splitList } from "@/lib/adminForm";
import { isImageFile } from "@/lib/certMedia";
import { formatPeriod, formatPartialDate, isUpcoming } from "@/lib/dates";
import type { certifications, events, moments, projects } from "@/lib/db/schema";
import { storedPath } from "@/lib/storedPath";
import type { CollectionRules } from "./Collection";

export type CertificationRow = typeof certifications.$inferSelect;
export type MomentRow = typeof moments.$inferSelect;
export type ProjectRow = typeof projects.$inferSelect;
export type EventRow = typeof events.$inferSelect;

const together = (...parts: (string | null | undefined)[]) => parts.filter(Boolean).join(", ");

export const certificateRules: CollectionRules<CertificationRow> = {
  page: "certificats",
  path: "/api/certifications",
  title: "Certificats",
  intro: "Diplômes, prix et attestations. Les images et les PDF s’affichent sur le site.",
  add: "Ajouter un certificat",
  empty: "Aucun certificat pour le moment.",
  file: {
    name: "file",
    label: "Choisir le certificat, ou le glisser ici",
    hint: "Photo, capture d’écran ou PDF.",
    accept: "image/jpeg,image/png,image/webp,application/pdf",
  },
  fields: [
    { name: "titleFr", label: "Titre", kind: "text", required: true, wide: true },
    { name: "issuer", label: "Délivré par", kind: "text" },
    { name: "year", label: "Année", kind: "text" },
  ],
  english: [{ name: "titleEn", label: "Titre", kind: "text", wide: true }],
  blank: { titleFr: "", titleEn: "", issuer: "", year: "" },
  toValues: (row) => ({ titleFr: row.titleFr, titleEn: row.titleEn, issuer: row.issuer ?? "", year: row.year ?? "" }),
  toBody: (values) => values,
  name: (row) => row.titleFr,
  meta: (row) => together(row.issuer, row.year),
  picture: (row) => ({ src: row.fileUrl, isImage: isImageFile({ url: storedPath(row.fileUrl) }) }),
  warning: "Le fichier sera effacé aussi.",
};

export const photoRules: CollectionRules<MomentRow> = {
  page: "photos",
  path: "/api/moments",
  title: "Photos",
  intro: "Vos moments forts. Les photos trop lourdes sont réduites automatiquement avant l’envoi.",
  add: "Ajouter une photo",
  empty: "Aucune photo pour le moment.",
  file: {
    name: "file",
    label: "Choisir une photo, ou la glisser ici",
    hint: "JPG, PNG ou WEBP.",
    accept: "image/jpeg,image/png,image/webp",
  },
  fields: [
    { name: "titleFr", label: "Titre", kind: "text", required: true, wide: true },
    { name: "captionFr", label: "Légende", kind: "area" },
    { name: "location", label: "Lieu", kind: "text" },
    { name: "takenAt", label: "Date", kind: "date", hint: "L’année seule suffit." },
    { name: "published", label: "Visible sur le site", kind: "check" },
  ],
  english: [
    { name: "titleEn", label: "Titre", kind: "text", wide: true },
    { name: "captionEn", label: "Légende", kind: "area" },
  ],
  blank: { titleFr: "", titleEn: "", captionFr: "", captionEn: "", location: "", takenAt: "", published: true },
  toValues: (row) => ({
    titleFr: row.titleFr,
    titleEn: row.titleEn,
    captionFr: row.captionFr ?? "",
    captionEn: row.captionEn ?? "",
    location: row.location ?? "",
    takenAt: row.takenAt ?? "",
    published: row.published !== false,
  }),
  toBody: (values) => values,
  name: (row) => row.titleFr,
  meta: (row) => together(row.location, row.takenAt && formatPartialDate(row.takenAt, "fr")),
  isHidden: (row) => row.published === false,
  picture: (row) => ({ src: row.imageUrl, isImage: true }),
  warning: "La photo sera effacée aussi.",
};

const DOMAINS = { ai: "Intelligence artificielle", backend: "Backend", mobile: "Mobile" };
const CHAPTERS = { tech: "Technologie", africa: "Afrique", aviation: "Aviation" };

function technologies(row: ProjectRow): string[] {
  try {
    const list: unknown = JSON.parse(row.technologies);
    return Array.isArray(list) ? list.map(String) : [];
  } catch {
    return [];
  }
}

export const projectRules: CollectionRules<ProjectRow> = {
  page: "projets",
  path: "/api/projects",
  title: "Projets",
  intro: "Dans l’ordre du site : les premiers sont les plus visibles.",
  add: "Ajouter un projet",
  empty: "Aucun projet pour le moment.",
  fields: [
    { name: "title", label: "Nom du projet", kind: "text", required: true, wide: true },
    { name: "shortFr", label: "En une phrase", kind: "area", required: true },
    { name: "longFr", label: "Ce que vous avez fait", kind: "area", required: true, hint: "Une ligne par point." },
    { name: "category", label: "Domaine", kind: "choice", options: DOMAINS },
    { name: "chapter", label: "Thème", kind: "choice", options: CHAPTERS },
    { name: "technologies", label: "Technologies", kind: "text", wide: true, hint: "Séparées par des virgules." },
    { name: "dateLabel", label: "Période", kind: "text", hint: "Par exemple : juin 2026." },
    { name: "github", label: "Lien GitHub", kind: "url" },
    { name: "live", label: "Lien du site ou de l’application", kind: "url", wide: true },
    { name: "isVisible", label: "Visible sur le site", kind: "check" },
  ],
  english: [
    { name: "shortEn", label: "En une phrase", kind: "area" },
    { name: "longEn", label: "Ce que vous avez fait", kind: "area", hint: "Une ligne par point." },
  ],
  blank: {
    title: "", shortFr: "", shortEn: "", longFr: "", longEn: "", category: "ai", chapter: "tech",
    technologies: "", dateLabel: "", github: "", live: "", isVisible: true,
  },
  toValues: (row) => ({
    title: row.title,
    shortFr: row.shortFr,
    shortEn: row.shortEn,
    longFr: row.longFr,
    longEn: row.longEn,
    category: row.category,
    chapter: row.chapter,
    technologies: technologies(row).join(", "),
    dateLabel: row.dateLabel ?? "",
    github: row.github ?? "",
    live: row.live ?? "",
    isVisible: !row.isPrivate,
  }),
  toBody: ({ isVisible, ...values }, row, rows) => ({
    ...values,
    technologies: splitList(String(values.technologies)),
    isPrivate: !isVisible,
    // The address of a page never changes once it has been shared.
    ...(row ? {} : { slug: slugFor(String(values.title), rows.map((r) => r.slug)) }),
  }),
  name: (row) => row.title,
  meta: (row) => row.shortFr,
  isHidden: (row) => row.isPrivate === true,
  warning: "Sa page disparaîtra du site.",
};

export const eventRules: CollectionRules<EventRow> = {
  page: "evenements",
  path: "/api/events",
  title: "Événements",
  intro: "Conférences, ateliers et concours. Ceux à venir passent en tête du site.",
  add: "Ajouter un événement",
  empty: "Aucun événement pour le moment.",
  fields: [
    { name: "titleFr", label: "Nom de l’événement", kind: "text", required: true, wide: true },
    { name: "descFr", label: "Votre rôle, en une ou deux phrases", kind: "area", required: true },
    { name: "startsAt", label: "Date", kind: "date", required: true, hint: "Le jour est facultatif." },
    { name: "endsAt", label: "Dernier jour", kind: "date", hint: "Seulement s’il dure plusieurs jours." },
    { name: "location", label: "Lieu", kind: "text" },
    { name: "url", label: "Lien", kind: "url" },
    { name: "published", label: "Visible sur le site", kind: "check" },
  ],
  english: [
    { name: "titleEn", label: "Nom de l’événement", kind: "text", wide: true },
    { name: "descEn", label: "Votre rôle", kind: "area" },
  ],
  blank: {
    titleFr: "", titleEn: "", descFr: "", descEn: "", startsAt: "", endsAt: "", location: "", url: "", published: true,
  },
  toValues: (row) => ({
    titleFr: row.titleFr,
    titleEn: row.titleEn,
    descFr: row.descFr,
    descEn: row.descEn,
    startsAt: row.startsAt,
    endsAt: row.endsAt ?? "",
    location: row.location ?? "",
    url: row.url ?? "",
    published: row.published !== false,
  }),
  toBody: (values, row, rows) => ({
    ...values,
    ...(row ? {} : { slug: slugFor(`${values.titleFr} ${String(values.startsAt).slice(0, 4)}`, rows.map((r) => r.slug)) }),
  }),
  name: (row) => row.titleFr,
  meta: (row) => together(formatPeriod(row.startsAt, row.endsAt, "fr"), row.location),
  isHidden: (row) => row.published === false,
  groups: (rows, today) => [
    { title: "À venir", rows: rows.filter((row) => isUpcoming(row, today)) },
    { title: "Passés", rows: rows.filter((row) => !isUpcoming(row, today)).reverse() },
  ],
};
