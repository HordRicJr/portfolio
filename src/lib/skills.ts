import type { Text } from "@/content/types";
import type { Project } from "@/lib/site";

export type SkillGroup = {
  title: Text;
  items: { name: string; projects: Pick<Project, "slug" | "title" | "motif">[] }[];
};

/** Attaches to each skill the projects whose stack proves it. */
export function linkSkills(
  groups: { title: Text; items: { name: string; matches?: string[] }[] }[],
  projects: Pick<Project, "slug" | "title" | "motif" | "technologies">[]
): SkillGroup[] {
  return groups.map(({ title, items }) => ({
    title,
    items: items.map(({ name, matches = [] }) => {
      const names = new Set([name, ...matches].map((n) => n.toLowerCase()));
      return {
        name,
        projects: projects
          .filter((p) => p.technologies.some((t) => names.has(t.toLowerCase())))
          .map(({ slug, title: projectTitle, motif }) => ({ slug, title: projectTitle, motif })),
      };
    }),
  }));
}
