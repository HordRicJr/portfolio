import assert from "node:assert/strict";
import { existsSync, readdirSync, readFileSync } from "node:fs";
import { test } from "node:test";
import { EVENTS, RETIRED_EVENT_SLUGS } from "../src/content/events";
import { AWARDS, EDUCATION, EXPERIENCE, PERSON, SKILLS, VOLUNTEERING } from "../src/content/profile";
import { PROJECTS } from "../src/content/projects";
import { MOTIFS } from "../src/components/cloth/motifs";
import { CELL, TILES } from "../src/components/cloth/wax";
import { waxImages } from "../scripts/print-wax";
import { pdfCover } from "../src/lib/pdfCover";
import { linkSkills } from "../src/lib/skills";
import en from "../src/messages/en.json";
import fr from "../src/messages/fr.json";

const PARTIAL_DATE = /^\d{4}(-(0[1-9]|1[0-2])(-(0[1-9]|[12]\d|3[01]))?)?$/;
const unique = (values: string[]) => assert.equal(new Set(values).size, values.length);

/** Collects every { fr, en } pair and every plain string found in a value. */
function walk(value: unknown, path: string, visit: (path: string, value: object | string) => void) {
  if (typeof value === "string") return visit(path, value);
  if (typeof value !== "object" || value === null) return;
  visit(path, value);
  for (const [key, child] of Object.entries(value)) walk(child, `${path}.${key}`, visit);
}

test("project and event slugs are unique and safe in a URL", () => {
  for (const slugs of [PROJECTS.map((p) => p.slug), EVENTS.map((e) => e.slug)]) {
    unique(slugs);
    for (const slug of slugs) assert.match(slug, /^[a-z0-9]+(-[a-z0-9]+)*$/);
  }
  for (const slug of RETIRED_EVENT_SLUGS) assert.ok(!EVENTS.some((e) => e.slug === slug));
});

test("every project has its own cloth", () => {
  for (const { motif } of PROJECTS) assert.ok(motif in MOTIFS, motif);
  unique(PROJECTS.map((p) => p.motif));
});

test("dates are as precise as declared and in order", () => {
  for (const { slug, start, end } of PROJECTS) {
    assert.match(start, PARTIAL_DATE, slug);
    if (end && end !== "now") {
      assert.match(end, PARTIAL_DATE, slug);
      assert.ok(end >= start.slice(0, end.length), slug);
    }
  }
  for (const { slug, startsAt, endsAt } of EVENTS) {
    assert.match(startsAt, PARTIAL_DATE, slug);
    if (endsAt) assert.ok(endsAt >= startsAt.slice(0, endsAt.length), slug);
  }
});

test("everything is translated, with no em dash in public copy", () => {
  walk({ PROJECTS, EVENTS, AWARDS, EDUCATION, EXPERIENCE, PERSON, SKILLS, VOLUNTEERING, fr, en }, "", (path, value) => {
    if (typeof value === "string") {
      assert.ok(value.trim(), `${path} is empty`);
      assert.ok(!value.includes("—"), `${path} has an em dash`);
      return;
    }
    if (path === "" || !("fr" in value || "en" in value)) return;
    const pair = value as { fr: unknown; en: unknown };
    assert.equal(typeof pair.fr, typeof pair.en, path);
    if (Array.isArray(pair.fr)) assert.equal(pair.fr.length, (pair.en as unknown[]).length, path);
  });
});

test("both dictionaries have the same keys", () => {
  const keys = (dict: object) => {
    const found: string[] = [];
    walk(dict, "", (path) => found.push(path));
    return found.sort();
  };
  assert.deepEqual(keys(en), keys(fr));
});

test("the files the profile points to exist", () => {
  for (const file of [PERSON.photoUrl, PERSON.cvPdf.fr, PERSON.cvPdf.en]) {
    assert.ok(existsSync(`public${file}`), file);
  }
});

test("a skill is linked only to projects that list it", () => {
  const groups = [{ title: { fr: "a", en: "a" }, items: [{ name: "Python", matches: ["FastAPI"] }, { name: "Jira" }] }];
  const project = (slug: string, technologies: string[]) => ({ slug, title: slug, motif: "seed" as const, technologies });
  const [{ items }] = linkSkills(groups, [project("a", ["fastapi"]), project("b", ["Java"])]);
  assert.deepEqual(items.map((s) => s.projects.map((p) => p.slug)), [["a"], []]);
});

test("the wax images match their drawings", () => {
  const images = waxImages();
  assert.deepEqual(readdirSync("public/wax").sort(), Object.keys(images).sort(), "run: npm run wax");
  for (const [name, drawing] of Object.entries(images)) {
    assert.equal(readFileSync(`public/wax/${name}`, "utf8"), drawing, `${name} is out of date, run: npm run wax`);
  }
});

test("a wax image repeats at the size the page gives it", () => {
  for (const [name, { pitch }] of Object.entries(TILES)) {
    assert.match(readFileSync(`public/wax/${name}.svg`, "utf8"), new RegExp(`width="${pitch * 2}" height="${CELL}"`));
  }
});

test("the first sheet of a PDF becomes a small picture", async () => {
  const image = await pdfCover(new Uint8Array(readFileSync("public/cv/CV_ASSOUN_Rodrigue_FR.pdf")));
  assert.equal(image.toString("latin1", 8, 12), "WEBP");
  assert.ok(image.length > 5_000 && image.length < 200_000, `${image.length} bytes`);
});
