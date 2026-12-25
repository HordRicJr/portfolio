/** Shared by every print. Nothing heavy lives here: the drawings are in motifs.tsx. */

/** Motifs are drawn around (0,0) inside a square cell of this many units. */
export const CELL = 120;

export const DYE = {
  ink: "#1f1410",
  white: "#ffffff",
  laterite: "#c0371b",
  palm: "#0b6b4b",
  sun: "#f3b52b",
  aqua: "#93d3c9",
  rose: "#e8718a",
} as const;

const { ink, white, laterite, palm, sun, aqua, rose } = DYE;

/** Ground colour, and distance between two columns: tighter than CELL so figures interlock. */
type Tile = { ground: string; pitch: number };

/** One per printed cloth; `npm run wax` draws them into public/wax. */
export const TILES = {
  eye: { ground: laterite, pitch: 94 },
  shield: { ground: palm, pitch: 98 },
  spiral: { ground: aqua, pitch: 94 },
  cowrie: { ground: rose, pitch: 94 },
  trefoil: { ground: sun, pitch: 94 },
  lens: { ground: ink, pitch: 94 },
  apron: { ground: aqua, pitch: 94 },
  fork: { ground: palm, pitch: 94 },
  record: { ground: sun, pitch: 94 },
  chain: { ground: palm, pitch: 108 },
  book: { ground: laterite, pitch: 112 },
  drawers: { ground: white, pitch: 110 },
  household: { ground: laterite, pitch: 94 },
  basket: { ground: ink, pitch: CELL },
  pin: { ground: aqua, pitch: 94 },
  seed: { ground: sun, pitch: 94 },
  /** The Christmas wrapping. */
  noel: { ground: laterite, pitch: 100 },
} satisfies Record<string, Tile>;

export type TileName = keyof typeof TILES;
export type MotifName = Exclude<TileName, "noel">;

/** Top view of an airliner, nose up, in a 100-unit box. */
export const PLANE_PATH =
  "M0-46C5-46 7-37 7-27V-12L45 13V23L7 12 5 31 17 40V47L0 42-17 47V40L-5 31-7 12-45 23V13L-7-12V-27C-7-37-5-46 0-46Z";

export function WaxPlane({
  body = white,
  line = ink,
  accent = sun,
}: {
  body?: string;
  line?: string;
  accent?: string;
}) {
  return (
    <>
      <path d={PLANE_PATH} fill={body} stroke={line} strokeWidth={5} strokeLinejoin="round" />
      <path
        d="M0-33V33M13-3 13 9M21 2V12M29 7V15M37 12V18M-13-3V9M-21 2V12M-29 7V15M-37 12V18"
        stroke={accent}
        strokeWidth={3.4}
        strokeLinecap="round"
        fill="none"
      />
    </>
  );
}
