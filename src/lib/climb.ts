import type { PartialDate, Text } from "@/content/types";
import { isUpcoming, toDecimalYear } from "@/lib/dates";
import type { SiteData } from "@/lib/site";

export type StepKind = "project" | "event" | "award";
export type Step = { kind: StepKind; title: Text; date: PartialDate; at: number };

/** Every dated project, event and award up to today, oldest first. */
export function climbSteps(
  projects: Pick<SiteData["projects"][number], "title" | "start">[],
  events: Pick<SiteData["events"][number], "title" | "startsAt" | "endsAt">[],
  awards: { title: Text; date: PartialDate }[],
  today: string
): Step[] {
  const step = (kind: StepKind, title: Text, date: PartialDate): Step => ({
    kind,
    title,
    date,
    at: toDecimalYear(date),
  });
  return [
    ...projects.flatMap((p) => (p.start ? [step("project", { fr: p.title, en: p.title }, p.start)] : [])),
    ...events.map((e) => step("event", e.title, e.startsAt)),
    ...awards.map((a) => step("award", a.title, a.date)),
  ]
    .filter(({ date }) => date.slice(0, 10) <= today || !isUpcoming({ startsAt: date }, today))
    .sort((a, b) => a.at - b.at);
}
