/** Season's greetings. Lomé is on GMT all year, so a day in Lomé is a UTC day. */

export type FeastKind = "noel" | "annee";
/** For the new year, `year` is the one that begins. */
export type Feast = { kind: FeastKind; year: number };
/** "noel-2026": the same feast is always the same text, which React can compare. */
export type FeastKey = `${FeastKind}-${number}`;

export const feastKey = ({ kind, year }: Feast): FeastKey => `${kind}-${year}`;

export function parseFeast(key: string): Feast | null {
  const [, kind, year] = /^(noel|annee)-(\d{4})$/.exec(key) ?? [];
  return kind ? { kind: kind as FeastKind, year: Number(year) } : null;
}

/** Christmas from the 24th to the last second of the year, then the new year until 15 January. */
export function feastAt(now: Date): Feast | null {
  const [year, month, day] = [now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()];
  if (month === 11 && day >= 24) return { kind: "noel", year };
  if (month === 0 && day <= 15) return { kind: "annee", year };
  return null;
}

const firstDay = ({ kind, year }: Feast) => (kind === "noel" ? Date.UTC(year, 11, 24) : Date.UTC(year, 0, 1));

/** Milliseconds until the greeting appears, changes or goes away. */
export function untilNextFeast(now: Date): number {
  const year = now.getUTCFullYear();
  const changes = [Date.UTC(year, 0, 16), Date.UTC(year, 11, 24), Date.UTC(year + 1, 0, 1)];
  return changes.find((change) => change > now.getTime())! - now.getTime();
}

export const isLeapYear = (year: number) => new Date(Date.UTC(year, 1, 29)).getUTCMonth() === 1;

export const NAME_LENGTH = 40;
const cleanName = (name: string | null) => (name ?? "").replace(/\s+/g, " ").trim().slice(0, NAME_LENGTH).trim();

/** A greeting sent to someone. */
export type Wish = Feast & { to: string; from: string };

/** The names go after the "#": a browser never sends that part to the server. */
export function wishHash({ kind, year, to, from }: Wish): string {
  const parts = new URLSearchParams({ voeux: feastKey({ kind, year }) });
  if (cleanName(to)) parts.set("pour", cleanName(to));
  if (cleanName(from)) parts.set("de", cleanName(from));
  return `#${parts}`;
}

/** A greeting can be opened late, but never before its first day. */
export function readWish(hash: string, now: Date): Wish | null {
  const parts = new URLSearchParams(hash.replace(/^#/, ""));
  const feast = parseFeast(parts.get("voeux") ?? "");
  if (!feast || firstDay(feast) > now.getTime()) return null;
  return { ...feast, to: cleanName(parts.get("pour")), from: cleanName(parts.get("de")) };
}
