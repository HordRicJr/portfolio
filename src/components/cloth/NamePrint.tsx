import type { ReactNode } from "react";
import { printRow, type NameLetter } from "@/lib/nameLetters";
import { ALPHABET, LetterArt } from "./alphabet";
import { DYE } from "./wax";

const { ink, white, laterite, palm, sun, aqua, rose } = DYE;

/** Ground colour, then the colours of the small print between the medallions. */
const DYES = [
  [laterite, sun, white],
  [sun, laterite, white],
  [palm, sun, white],
  [aqua, laterite, white],
  [rose, sun, white],
  [ink, sun, laterite],
] as const;

export const DYE_COUNT = DYES.length;
export const groundOf = (dye: number) => DYES[dye % DYE_COUNT][0];

/** Medallions touch in a brick pattern: each row sits in the hollows of the last. */
const STEP = 114;
const ROW = 98;
const SCALE = 1.2;
/** How many medallions cover a surface, in px. */
export const printSize = (width: number, height: number, scale = SCALE) => ({
  columns: Math.ceil(width / (STEP * scale)) + 1,
  rows: Math.ceil(height / (ROW * scale)) + 1,
});

// A cloth holds hundreds of these: each edge is a single shape, to stay quick on phones.

/** Dots on a circle: a dashed line whose dashes are only round ends. */
const Beads = ({ n, radius, size, color }: { n: number; radius: number; size: number; color: string }) => (
  <circle
    r={radius}
    fill="none"
    stroke={color}
    strokeWidth={size * 2}
    strokeLinecap="round"
    strokeDasharray={`0 ${((2 * Math.PI * radius) / n).toFixed(3)}`}
  />
);

const spikes = (n: number, inner: number, outer: number) =>
  `M${Array.from({ length: n * 2 }, (_, i) => {
    const angle = (Math.PI * i) / n;
    const radius = i % 2 ? inner : outer;
    return `${(Math.sin(angle) * radius).toFixed(1)} ${(-Math.cos(angle) * radius).toFixed(1)}`;
  }).join("L")}Z`;

/** The edge of a medallion tells which word a letter belongs to. */
const EDGES: ((color: string) => ReactNode)[] = [
  (color) => <Beads n={24} radius={50} size={5.4} color={color} />,
  (color) => <path d={spikes(20, 48, 58)} fill={color} />,
  (color) => <Beads n={12} radius={46} size={11.5} color={color} />,
  (color) => <path d={spikes(8, 50, 60)} fill={color} />,
];
const STAR = spikes(8, 19, 50);

/** The dye a name gets until the visitor picks another. */
export const firstDye = (words: NameLetter[][]) =>
  words.flat().reduce((sum, { motif }, i) => sum + motif * (i + 1), 0) % DYE_COUNT;

type Props = {
  words: NameLetter[][];
  dye: number;
  id: string;
  columns: number;
  rows: number;
  scale?: number;
  className?: string;
};

/** A cloth that spells a full name: one medallion per letter, a star after each word. */
export function NamePrint({ words, dye, id, columns, rows, scale = SCALE, className }: Props) {
  const [ground, bright, pale] = DYES[dye % DYE_COUNT];
  const dark = ground === ink;
  const edge = dark ? white : ink;
  const cells = words.flatMap((word, w) => [
    ...word.map(({ motif }) => `${id}-${motif}-${w % EDGES.length}`),
    `${id}-star`,
  ]);
  // The small print in the two hollows on the right of each medallion.
  const gaps = (
    <>
      <path d="M57-40h0M64.8-26.5h0M49.2-26.5h0M0 57h0M7.8 70.5h0M-7.8 70.5h0" stroke={edge} strokeWidth={6} strokeLinecap="round" />
      <path d="M57-31h0M0 66h0" stroke={dark ? bright : pale} strokeWidth={8.8} strokeLinecap="round" />
    </>
  );
  const drawn = new Map<string, ReactNode>();
  words.forEach((word, w) =>
    word.forEach(({ motif }) => {
      const key = `${id}-${motif}-${w % EDGES.length}`;
      drawn.set(
        key,
        <g id={key} key={key}>
          {EDGES[w % EDGES.length](edge)}
          <circle r={51} fill={edge} />
          <circle r={45} fill={ALPHABET[motif].disc} stroke={dark ? ink : undefined} strokeWidth={dark ? 3 : undefined} />
          <LetterArt letter={motif} />
          {gaps}
        </g>,
      );
    }),
  );

  return (
    <svg className={className} width="100%" height="100%" aria-hidden focusable="false">
      <defs>
        {[...drawn.values()]}
        <g id={`${id}-star`}>
          <path d={STAR} fill={edge} />
          <g transform="rotate(22.5)">
            <Beads n={8} radius={37} size={4} color={bright} />
          </g>
          <circle r={24} fill={edge} />
          <circle r={18} fill={bright} />
          <circle r={9} fill={dark ? laterite : pale} />
          {gaps}
        </g>
      </defs>
      <rect width="100%" height="100%" fill={ground} />
      {/* Not an SVG pattern: a tile as long as a name is slow to print and comes out blurred. */}
      <g transform={`scale(${scale})`}>
        {Array.from({ length: rows }, (_, row) => {
          const order = printRow(cells.length, row);
          const shift = row % 2 ? 0 : STEP / 2;
          return Array.from({ length: columns }, (_, column) => (
            <use
              key={`${row}-${column}`}
              href={`#${cells[order[column % order.length]]}`}
              x={column * STEP + shift}
              y={(row + 0.5) * ROW}
            />
          ));
        })}
      </g>
    </svg>
  );
}
