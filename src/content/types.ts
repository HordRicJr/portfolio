import type { MotifName } from "@/components/cloth/motifs";

export type Text = { fr: string; en: string };

/** ISO date, as precise as we actually know it: "2026", "2026-06" or "2026-06-20". */
export type PartialDate = string;

export type Domain = "ai" | "backend" | "aviation" | "mobile";

export type ProjectContent = {
  slug: string;
  title: string;
  motif: MotifName;
  /** Why this cloth carries this motif. */
  motifNote: Text;
  domains: Domain[];
  start: PartialDate;
  /** Omit for a one-off, "now" for ongoing work. */
  end?: PartialDate | "now";
  short: Text;
  /** What was done, one fact per line. */
  points: { fr: string[]; en: string[] };
  technologies: string[];
  award?: Text;
  github?: string;
  live?: string;
  chapter: "africa" | "aviation" | "tech";
  category: "ai" | "backend" | "mobile";
  featured?: boolean;
};

export type EventContent = {
  slug: string;
  title: Text;
  desc: Text;
  location?: string;
  startsAt: PartialDate;
  endsAt?: PartialDate;
  url?: string;
};
