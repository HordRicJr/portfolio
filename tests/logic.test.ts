import assert from "node:assert/strict";
import { test } from "node:test";
import { joinDate, slugFor, splitDate, withEnglish } from "../src/lib/adminForm";
import { BOOKING_TIMES, firstBookableDay, overlaps, slotStart, takenTimes } from "../src/lib/booking";
import { barcodeText, bookingReference, flightNumber, ticketNumber } from "../src/lib/boardingPass";
import { cityCode } from "../src/lib/cityCodes";
import { climbSteps } from "../src/lib/climb";
import { formatPartialDate, formatPeriod, isUpcoming, toDecimalYear } from "../src/lib/dates";
import { feastAt, readWish, untilNextFeast, wishHash } from "../src/lib/feasts";
import { flightPosition } from "../src/lib/flight";
import { localePath } from "../src/lib/i18n";
import { calendarFile, googleCalendarUrl } from "../src/lib/calendar";
import { nameWords, printRow } from "../src/lib/nameLetters";
import { printLines } from "../src/lib/passLayout";
import { createRateLimiter } from "../src/lib/rateLimit";

test("dates show only the precision that is known", () => {
  assert.equal(formatPartialDate("2026", "fr"), "2026");
  assert.equal(formatPartialDate("2026-06", "fr"), "juin 2026");
  assert.equal(formatPartialDate("2026-06-20", "en"), "20 June 2026");
  assert.equal(formatPartialDate("2026-06-20T10:00:00Z", "en"), "20 June 2026");
});

test("periods", () => {
  assert.equal(formatPeriod("2026-07", "now", "fr"), "Depuis juillet 2026");
  assert.equal(formatPeriod("2025", "2026", "en"), "2025 to 2026");
  assert.equal(formatPeriod("2026-08", undefined, "en"), "August 2026");
});

test("a vague date is upcoming until its period is over", () => {
  assert.equal(isUpcoming({ startsAt: "2026-12" }, "2026-12-24"), true);
  assert.equal(isUpcoming({ startsAt: "2026-11" }, "2026-12-01"), false);
  assert.equal(isUpcoming({ startsAt: "2026-08", endsAt: "2027-01" }, "2026-12-24"), true);
  assert.equal(isUpcoming({ startsAt: "2026-12-24" }, "2026-12-24"), true);
});

test("the climb is in date order and leaves the future out", () => {
  const steps = climbSteps(
    [{ title: "P", start: "2025-03" }, { title: "No date", start: null }],
    [
      { title: { fr: "E", en: "E" }, startsAt: "2024-01-10", endsAt: null },
      { title: { fr: "F", en: "F" }, startsAt: "2027-02", endsAt: null },
    ],
    [{ title: { fr: "A", en: "A" }, date: "2020" }],
    "2026-12-24"
  );
  assert.deepEqual(steps.map((s) => s.title.en), ["A", "E", "P"]);
  assert.equal(toDecimalYear("2020"), 2020.5);
});

test("booking times run from 07:00 to 21:30", () => {
  assert.equal(BOOKING_TIMES[0], "07:00");
  assert.equal(BOOKING_TIMES.at(-1), "21:30");
  assert.equal(slotStart("2027-01-05", "10:00").toISOString(), "2027-01-05T10:00:00.000Z");
});

test("a 45 minute meeting also blocks the half hours around it", () => {
  const meeting = { startsAt: "2027-01-05T10:00:00.000Z", endsAt: "2027-01-05T10:45:00.000Z" };
  assert.deepEqual(takenTimes("2027-01-05", [meeting]), ["09:30", "10:00", "10:30"]);
  assert.deepEqual(takenTimes("2027-01-05", []), []);
  assert.equal(overlaps(meeting, slotStart("2027-01-05", "11:00")), false);
  const dayOff = { startsAt: "2027-01-05T00:00:00.000Z", endsAt: "2027-01-06T00:00:00.000Z" };
  assert.deepEqual(takenTimes("2027-01-05", [dayOff]), BOOKING_TIMES);
  assert.deepEqual(takenTimes("2027-01-06", [dayOff]), []);
});

test("the first bookable day is tomorrow in Lomé", () => {
  assert.equal(firstBookableDay(new Date("2026-12-31T23:59:00Z")), "2027-01-01");
});

test("French is at the root and English under /en", () => {
  assert.equal(localePath("fr", "/#projects"), "/#projects");
  assert.equal(localePath("en", "/#projects"), "/en#projects");
  assert.equal(localePath("en", "/projects/cona"), "/en/projects/cona");
  assert.equal(localePath("en"), "/en");
});

test("the rate limiter lets a key back in after the window", () => {
  const isLimited = createRateLimiter(2, 1000);
  assert.deepEqual([isLimited("a", 0), isLimited("a", 1), isLimited("a", 2), isLimited("b", 2)], [false, false, true, false]);
  assert.equal(isLimited("a", 1001), false);
});

test("the plane gives each section the same share of its route", () => {
  const tops = [0, 800, 3000];
  assert.deepEqual(flightPosition(tops, 0, 4000), { current: 0, progress: 0 });
  assert.deepEqual(flightPosition(tops, 800, 4000), { current: 1, progress: 1 / 3 });
  assert.deepEqual(flightPosition(tops, 1900, 4000), { current: 1, progress: 0.5 });
  assert.deepEqual(flightPosition(tops, 4000, 4000), { current: 2, progress: 1 });
});

test("a cloth spells the whole name, whatever its accents", () => {
  const spelled = (name: string) =>
    nameWords(name).map((word) => word.map(({ motif }) => String.fromCharCode(97 + motif)).join(""));
  assert.deepEqual(spelled("  KOFFI   Élé "), ["koffi", "ele"]);
  assert.deepEqual(spelled("Cɔna Œuvre"), ["cona", "oeuvre"]);
  assert.deepEqual(spelled("Akomagni Kodjovi Rodrigue ASSOUN"), ["akomagni", "kodjovi", "rodrigue", "assoun"]);
  assert.deepEqual(nameWords("Élé")[0].map(({ char }) => char), ["É", "L", "É"]);
  assert.deepEqual(nameWords(" 42 !"), []);
  for (const { motif } of nameWords("李 Ñandú Ольга").flat()) assert.ok(motif >= 0 && motif < 26);
});

test("every row of a cloth reads the name in order, from another place", () => {
  for (const length of [2, 3, 8, 36]) {
    const rows = [0, 1, 2].map((row) => printRow(length, row));
    for (const row of rows) {
      assert.deepEqual([...row].sort((a, b) => a - b), Array.from({ length }, (_, i) => i));
      row.forEach((cell, i) => assert.equal(row[(i + 1) % length], (cell + 1) % length));
    }
    assert.notEqual(rows[0][0], rows[1][0]);
    if (length > 2) assert.notEqual(rows[0][0], rows[2][0]);
  }
});

test("a booking becomes a tentative calendar event in GMT", () => {
  const event = {
    start: slotStart("2027-06-22", "21:30"),
    minutes: 165,
    title: "Rendez-vous; avec, moi",
    description: "Demande envoyée. Je vous réponds par e-mail pour confirmer ce créneau, à très bientôt.",
    url: "https://example.com",
  };
  const ics = calendarFile(event, "id-1", new Date("2027-06-01T08:00:00Z"));
  assert.match(ics, /DTSTART:20270622T213000Z\r\nDTEND:20270623T001500Z\r\nSTATUS:TENTATIVE/);
  assert.match(ics, /SUMMARY:Rendez-vous\\; avec\\, moi\r\n/);
  for (const line of ics.split("\r\n")) assert.ok(Buffer.byteLength(line) <= 75, line);
  assert.ok(ics.replace(/\r\n /g, "").includes("créneau\\, à très bientôt."));
  assert.equal(new URL(googleCalendarUrl(event)).searchParams.get("dates"), "20270622T213000Z/20270623T001500Z");
});

test("the numbers of a boarding pass come from the booking", () => {
  const references = Array.from({ length: 5000 }, (_, id) => bookingReference(id + 1));
  assert.equal(new Set(references).size, 5000);
  assert.ok(references.every((reference) => /^[A-HJ-NP-Z2-9]{6}$/.test(reference)));
  const start = slotStart("2027-08-03", "10:00");
  assert.equal(flightNumber(start), "107");
  assert.equal(ticketNumber(start), "228 2708031000");
  assert.equal(cityCode("Yaoundé"), "YAO");
  assert.equal(cityCode("Saint-Rémy-lès-Chevreuse"), "SRL");
  assert.equal(cityCode("東京"), null);
});

test("the bar code holds the 60 characters IATA asks for", () => {
  const code = barcodeText({
    name: "Zoé Lawson-Body d'Almeida",
    reference: "KZ3ZKS",
    from: "PAR",
    flight: "107",
    start: slotStart("2027-08-03", "10:00"),
    sequence: 2,
  });
  assert.equal(code, "M1ZOE LAWSON BODY D ALEKZ3ZKS PARLFWWAX0107 215F001A0002 100");
  assert.equal(code.length, 60);
});

test("texts are cut to the room they have on the pass", () => {
  assert.deepEqual(printLines("AFI MENSAH", 12, 2), ["AFI MENSAH"]);
  assert.deepEqual(printLines("AKOMAGNI KODJOVI RODRIGUE LAWSON-BODY", 17, 2), ["AKOMAGNI KODJOVI", "RODRIGUE LAWSON-…"]);
  assert.deepEqual(printLines("CONSTANTINOPLE", 6, 1), ["CONST…"]);
});

test("the admin gives each page its own address", () => {
  assert.equal(slugFor("Été à Lomé !", []), "ete-a-lome");
  assert.equal(slugFor("DevFest", ["devfest", "devfest-2"]), "devfest-3");
  assert.equal(slugFor("???", []), "sans-titre");
});

test("dates typed in the admin keep the precision they were given", () => {
  for (const date of ["", "2026", "2026-06", "2026-06-20"]) assert.equal(joinDate(splitDate(date)), date);
  assert.equal(joinDate({ year: "2027", month: "02", day: "31" }), "2027-02-28");
});

test("an empty English field takes the French text", () => {
  assert.deepEqual(withEnglish({ titleFr: "Prix", titleEn: " ", descFr: "Un", descEn: "One", published: true }), {
    titleFr: "Prix", titleEn: "Prix", descFr: "Un", descEn: "One", published: true,
  });
});

test("the new year replaces Christmas at midnight in Lomé", () => {
  const at = (date: string) => feastAt(new Date(date));
  assert.equal(at("2026-12-23T23:59:59Z"), null);
  assert.deepEqual(at("2026-12-24T00:00:00Z"), { kind: "noel", year: 2026 });
  assert.deepEqual(at("2026-12-31T23:59:59.999Z"), { kind: "noel", year: 2026 });
  assert.deepEqual(at("2027-01-01T00:00:00Z"), { kind: "annee", year: 2027 });
  assert.deepEqual(at("2027-01-15T23:59:59Z"), { kind: "annee", year: 2027 });
  assert.equal(at("2027-01-16T00:00:00Z"), null);
  // Still 31 December in New York, already the new year in Lomé.
  assert.equal(at("2026-12-31T19:00:00-05:00")?.kind, "annee");
  assert.equal(untilNextFeast(new Date("2026-12-31T23:59:58Z")), 2000);
  for (const day of ["2026-01-03", "2026-06-01", "2026-12-24", "2027-01-16"]) {
    const now = new Date(`${day}T00:00:00Z`);
    const next = now.getTime() + untilNextFeast(now);
    assert.notDeepEqual(feastAt(new Date(next)), feastAt(new Date(next - 1)));
  }
});

test("a greeting travels in the address, and never opens early", () => {
  const wish = { kind: "annee", year: 2027, to: "Afi & Zoé d’Almeida", from: "Koffi" } as const;
  const hash = wishHash({ ...wish, to: `  ${wish.to} ` });
  assert.deepEqual(readWish(hash, new Date("2027-01-01T00:00:00Z")), wish);
  assert.deepEqual(readWish(hash, new Date("2027-03-01T00:00:00Z")), wish);
  assert.equal(readWish(hash, new Date("2026-12-31T23:59:59Z")), null);
  assert.equal(readWish("#projects", new Date()), null);
  assert.equal(readWish("#voeux=autre-2026", new Date()), null);
  assert.equal(readWish(`#voeux=noel-2026&pour=${"a".repeat(90)}`, new Date("2027-01-01"))?.to.length, 40);
});
