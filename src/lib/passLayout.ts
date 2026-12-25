import type { Barcode } from "./boardingPass";

/**
 * A boarding pass is described once, as shapes at fixed places, then drawn twice:
 * as SVG on the page and on a canvas for the image to download.
 */

export type Face = "print" | "label" | "display";

export type Item =
  | { kind: "text"; x: number; y: number; text: string; size: number; face: Face; color: string; bold?: boolean; end?: boolean }
  | { kind: "box"; x: number; y: number; width: number; height: number; fill?: string; stroke?: string; line?: number }
  | { kind: "path"; d: string; x: number; y: number; scale: number; turn: number; fill: string }
  | { kind: "cloth"; x: number; y: number; width: number; height: number }
  | { kind: "stamp"; x: number; y: number; text: string; size: number }
  | { kind: "tear"; from: [number, number]; to: [number, number] };

export type Layout = { width: number; height: number; outline: string; items: Item[] };

export type Stop = { code: string; place: string; time: string; day: string };

type Labels = Record<
  | "passenger" | "from" | "to" | "flight" | "date" | "departure" | "duration" | "gate" | "boarding" | "seat"
  | "sequence" | "reference" | "ticket" | "topic",
  string
>;

export type Pass = {
  title: string;
  /** The same words in the other language, as airlines print them. */
  otherTitle: string;
  labels: Labels;
  otherLabels: Labels;
  status: string;
  notice: string;
  carrier: string;
  passenger: string;
  from: Stop;
  to: Stop;
  flight: string;
  duration: string;
  gate: string;
  boarding: string;
  seat: string;
  sequence: string;
  reference: string;
  ticket: string;
  topic: string;
  barcode: Barcode;
};

export const PASS_COLORS = { ink: "#1f1410", soft: "#5b4d46", band: "#c0371b", paper: "#ffffff", rule: "#ddd3cc" };
const { ink, soft, band, paper, rule } = PASS_COLORS;

/** Every character of B612 Mono has the same width, so texts can be fitted without measuring them. */
export const PRINT_WIDTH = 0.66;
const PLANE =
  "M0-46C5-46 7-37 7-27V-12L45 13V23L7 12 5 31 17 40V47L0 42-17 47V40L-5 31-7 12-45 23V13L-7-12V-27C-7-37-5-46 0-46Z";

const roomFor = (width: number, size: number) => Math.floor(width / (size * PRINT_WIDTH));

/** Cuts a text into at most `max` lines of `length` characters; airlines cut long names too. */
export function printLines(text: string, length: number, max: number) {
  const lines: string[] = [];
  // A line may also end after a hyphen, as in "LAWSON-BODY".
  for (const word of text.split(/\s+|(?<=-)/).filter(Boolean)) {
    const last = lines[lines.length - 1];
    const longer = last?.endsWith("-") ? last + word : `${last} ${word}`;
    if (last && longer.length <= length) lines[lines.length - 1] = longer;
    else lines.push(word);
  }
  const kept = lines.slice(0, max);
  if (lines.length > max) kept[max - 1] = `${kept[max - 1].slice(0, length - 1)}…`;
  return kept.map((line) => (line.length > length ? `${line.slice(0, length - 1)}…` : line));
}

/** Prints smaller, down to `min`, before cutting. */
function fitted(text: string, width: number, size: number, min: number) {
  const fit = Math.max(min, Math.min(size, width / (text.length * PRINT_WIDTH)));
  return { size: fit, text: printLines(text, roomFor(width, fit), 1)[0] ?? "" };
}

const label = (x: number, y: number, text: string, size: number, color = soft, end = false): Item => ({
  kind: "text", x, y, text, size, face: "label", color, end,
});
const print = (x: number, y: number, text: string, size: number, end = false): Item => ({
  kind: "text", x, y, text, size, face: "print", color: ink, bold: true, end,
});
/** In B612 Mono the colon leans on the digit before it: it is printed apart, in the middle. */
function clock(x: number, y: number, time: string, size: number, end = false): Item[] {
  const start = end ? x - time.length * PRINT_WIDTH * size : x;
  const [hours, minutes] = time.split(":");
  return [
    print(start, y, `${hours} ${minutes}`, size),
    print(start + (hours.length * PRINT_WIDTH + 0.12) * size, y, ":", size),
  ];
}
const timeOrText = (x: number, y: number, value: string, size: number) =>
  /^\d\d:\d\d$/.test(value) ? clock(x, y, value, size) : [print(x, y, value, size)];
const plane = (x: number, y: number, scale: number, fill: string): Item => ({
  kind: "path", d: PLANE, x, y, scale, turn: 90, fill,
});

/** Card stock with rounded corners, notched at both ends of the tear line. */
function cardOutline(width: number, height: number, tear: { x: number } | { y: number }) {
  const r = 14;
  const n = 11;
  const at = "x" in tear ? tear.x : 0;
  const top = at ? `H${at - n}a${n} ${n} 0 0 0 ${2 * n} 0` : "";
  const bottom = at ? `H${at + n}a${n} ${n} 0 0 0 ${-2 * n} 0` : "";
  const down = "y" in tear ? `V${tear.y - n}a${n} ${n} 0 0 0 0 ${2 * n}` : "";
  const up = "y" in tear ? `V${tear.y + n}a${n} ${n} 0 0 0 0 ${-2 * n}` : "";
  return (
    `M${r} 0${top}H${width - r}a${r} ${r} 0 0 1 ${r} ${r}${down}V${height - r}a${r} ${r} 0 0 1 ${-r} ${r}` +
    `${bottom}H${r}a${r} ${r} 0 0 1 ${-r} ${-r}${up}V${r}a${r} ${r} 0 0 1 ${r} ${-r}Z`
  );
}

/** The bar code turned a quarter, as airlines print it next to the tear line. */
function barcodeItem({ path, width, height }: Barcode, x: number, y: number, room: number, upright: boolean): Item {
  const scale = room / width;
  return upright
    ? { kind: "path", d: path, x: x + height * scale, y, scale, turn: 90, fill: ink }
    : { kind: "path", d: path, x, y, scale, turn: 0, fill: ink };
}

/** The card handed over at a check-in desk: 8 by 3 1/4 inches, with a stub to tear off on the right. */
export function widePass(pass: Pass): Layout {
  const [width, height, bandHeight, tear] = [1100, 446, 70, 846];
  const { labels, otherLabels, from, to } = pass;
  const both = (key: keyof Labels) =>
    labels[key] === otherLabels[key] ? labels[key] : `${labels[key]} / ${otherLabels[key]}`;
  const left = 142;
  const stub = tear + 26;
  const stubRoom = width - 24 - stub;
  const name = fitted(pass.passenger, 560, 25, 15);
  const code = 60;

  const stop = (x: number, room: number, title: string, { code: letters, place, time, day }: Stop): Item[] => {
    const town = fitted(place, room, 17, 11);
    return [
      label(x, 158, title, 13),
      print(x - 3, 210, letters, code),
      print(x, 233, town.text, town.size),
      ...clock(x, 256, time, 15),
      print(x + 68, 256, day, 15),
    ];
  };
  const fields: [keyof Labels, string, number][] = [
    ["flight", pass.flight, left],
    ["date", from.day, left + 140],
    ["duration", pass.duration, left + 462],
  ];
  const boxes: [keyof Labels, string, number, number][] = [
    ["gate", pass.gate, left, 104],
    ["boarding", pass.boarding, left + 116, 184],
    ["seat", pass.seat, left + 312, 104],
  ];
  /** The stub has room for three letters; a year has four. */
  const stubCode = (letters: string) => Math.min(34, 102 / letters.length);
  const stubName = printLines(pass.passenger, roomFor(stubRoom, 15), 2);
  const topic = printLines(pass.topic, roomFor(330, 12), 1)[0];

  return {
    width,
    height,
    outline: cardOutline(width, height, { x: tear }),
    items: [
      { kind: "box", x: 0, y: 0, width, height, fill: paper },
      { kind: "box", x: 0, y: 0, width, height: bandHeight, fill: band },
      { kind: "cloth", x: 0, y: 0, width: 114, height },
      plane(left + 16, bandHeight / 2, 0.36, paper),
      { kind: "text", x: left + 44, y: 46, text: pass.carrier, size: 30, face: "display", color: paper, bold: true },
      { kind: "text", x: tear - 24, y: 34, text: pass.title, size: 20, face: "label", color: paper, bold: true, end: true },
      label(tear - 24, 54, pass.otherTitle, 14, paper, true),
      { kind: "text", x: stub, y: 34, text: pass.title, size: 17, face: "label", color: paper, bold: true },
      label(stub, 54, pass.otherTitle, 13, paper),

      label(left, 98, both("passenger"), 13),
      print(left, 126, name.text, name.size),
      ...stop(left, 250, both("from"), from),
      plane(left + 278, 190, 0.5, band),
      ...stop(left + 330, 230, both("to"), to),
      { kind: "box", x: left, y: 270, width: 560, height: 1.5, fill: rule },
      ...fields.flatMap(([key, value, x]) => [label(x, 290, both(key), 13), print(x, 311, value, 17)]),
      label(left + 316, 290, both("departure"), 13),
      ...clock(left + 316, 311, from.time, 17),
      ...boxes.flatMap(([key, value, x, room]): Item[] => [
        { kind: "box", x, y: 326, width: room, height: 66, stroke: ink, line: 2.5 },
        label(x + 12, 345, both(key), 13),
        ...timeOrText(x + 12, 381, value, 32),
      ]),
      ...(topic ? [label(left, 415, labels.topic, 13), print(left + 56, 415, topic, 12)] : []),
      label(left, 433, pass.notice, 12),
      { kind: "stamp", x: left + 502, y: 360, text: pass.status, size: 16 },
      barcodeItem(pass.barcode, 730, 88, 342, true),

      { kind: "tear", from: [tear, 18], to: [tear, height - 18] },
      label(stub, 94, labels.passenger, 12),
      ...stubName.map((line, i) => print(stub, 113 + i * 18, line, 15)),
      print(stub - 2, 180, from.code, stubCode(from.code)),
      plane(stub + 103, 168, 0.3, band),
      print(stub + 134, 180, to.code, stubCode(to.code)),
      label(stub, 206, labels.flight, 12),
      print(stub, 225, pass.flight, 16),
      label(stub + 104, 206, labels.date, 12),
      print(stub + 104, 225, from.day.replace(/ \d+$/, ""), 16),
      label(stub, 252, labels.gate, 12),
      print(stub, 277, pass.gate, 23),
      label(stub + 60, 252, labels.boarding, 12),
      ...clock(stub + 60, 277, pass.boarding, 23),
      label(stub + 162, 252, labels.seat, 12),
      print(stub + 162, 277, pass.seat, 23),
      { kind: "box", x: stub, y: 293, width: stubRoom, height: 1.5, fill: rule },
      label(stub, 314, labels.reference, 12),
      print(stub, 337, pass.reference, 21),
      label(stub + 134, 314, labels.sequence, 12),
      print(stub + 134, 337, pass.sequence, 21),
      label(stub, 364, labels.ticket, 12),
      print(stub, 383, pass.ticket, 15),
      label(stub, 415, pass.status, 13, band),
    ],
  };
}

/** The pass on a phone: the same parts one under the other, and the bar code across the stub. */
export function tallPass(pass: Pass): Layout {
  const width = 300;
  const left = 18;
  const room = width - left * 2;
  const { labels, from, to } = pass;
  const items: Item[] = [
    { kind: "cloth", x: 0, y: 58, width, height: 54 },
    plane(left + 9, 22, 0.2, paper),
    { kind: "text", x: left + 25, y: 28, text: pass.carrier, size: 18, face: "display", color: paper, bold: true },
    { kind: "text", x: left, y: 47, text: pass.title, size: 12, face: "label", color: paper, bold: true },
    label(width - left, 47, pass.otherTitle, 12, paper, true),
    label(left, 134, labels.passenger, 12),
  ];
  const name = printLines(pass.passenger, roomFor(room, 16), 3);
  items.push(...name.map((line, i) => print(left, 153 + i * 20, line, 16)));

  let y = 153 + name.length * 20;
  const town = (place: string) => printLines(place, roomFor(130, 12), 2);
  const extra = Math.max(town(from.place).length, town(to.place).length) * 14;
  const stop = (x: number, title: string, { code, place, time, day }: Stop, end: boolean): Item[] => {
    return [
      label(x, y + 6, title, 12, soft, end),
      print(x, y + 44, code, 40, end),
      ...town(place).map((line, i) => print(x, y + 61 + i * 14, line, 12, end)),
      ...clock(x, y + 68 + extra, time, 16, end),
      print(x, y + 84 + extra, day, 12, end),
    ];
  };
  items.push(...stop(left, labels.from, from, false), plane(width / 2, y + 31, 0.36, band));
  items.push(...stop(width - left, labels.to, to, true));

  y += 98 + extra;
  const row = (columns: [keyof Labels, string, number][], size: number) => {
    items.push(...columns.flatMap(([key, value, x]) => [label(x, y + 18, labels[key], 12), ...timeOrText(x, y + 37, value, size)]));
    y += 44;
  };
  items.push({ kind: "box", x: left, y, width: room, height: 1.5, fill: rule });
  row([["flight", pass.flight, left], ["departure", from.time, 122], ["duration", pass.duration, 190]], 15);
  y += 8;
  const boxes: [keyof Labels, string, number, number][] = [
    ["gate", pass.gate, left, 66],
    ["boarding", pass.boarding, left + 74, 116],
    ["seat", pass.seat, left + 198, 66],
  ];
  items.push(
    ...boxes.flatMap(([key, value, x, size]): Item[] => [
      { kind: "box", x, y, width: size, height: 58, stroke: ink, line: 2 },
      label(x + 9, y + 18, labels[key], 12),
      ...timeOrText(x + 9, y + 47, value, 25),
    ]),
  );
  y += 62;
  // Next to the numbers, where a gate agent would stamp the card.
  items.push({ kind: "stamp", x: 224, y: y + 28, text: pass.status, size: 13 });
  row([["reference", pass.reference, left], ["sequence", pass.sequence, 110]], 15);
  row([["ticket", pass.ticket, left]], 15);
  if (pass.topic) {
    const topic = printLines(pass.topic, roomFor(room, 13), 3);
    items.push(label(left, y + 18, labels.topic, 12), ...topic.map((line, i) => print(left, y + 36 + i * 17, line, 13)));
    y += 28 + topic.length * 17;
  }

  y += 22;
  const tear = y;
  const scale = room / pass.barcode.width;
  items.push(
    { kind: "tear", from: [16, tear], to: [width - 16, tear] },
    barcodeItem(pass.barcode, left, tear + 20, room, false),
    label(left, tear + 38 + pass.barcode.height * scale, pass.notice, 11),
  );
  const height = Math.ceil(tear + 52 + pass.barcode.height * scale);
  return {
    width,
    height,
    outline: cardOutline(width, height, { y: tear }),
    items: [
      { kind: "box", x: 0, y: 0, width, height, fill: paper },
      { kind: "box", x: 0, y: 0, width, height: 58, fill: band },
      ...items,
    ],
  };
}
