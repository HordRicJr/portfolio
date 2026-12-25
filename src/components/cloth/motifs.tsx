import type { ReactNode } from "react";

/**
 * Wax-print motifs. Each project gets one, drawn from what the project does.
 * Every motif is drawn around (0,0) inside a square cell of CELL units and is
 * repeated in half-drop, the way wax cloth is printed.
 */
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

export type Motif = {
  ground: string;
  /** Distance between two columns; tighter than CELL so figures interlock. */
  pitch?: number;
  /** Drawn once per cell, centred on (0,0). */
  figure: ReactNode;
  /** Optional filler drawn in the gaps between three figures. */
  filler?: ReactNode;
};

function ring(n: number, radius: number, render: (i: number) => ReactNode, offset = 0) {
  return Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${(360 / n) * i + offset}) translate(0 ${-radius})`}>
      {render(i)}
    </g>
  ));
}

const dots = (n: number, radius: number, r: number, fill: string, offset = 0) =>
  ring(n, radius, () => <circle r={r} fill={fill} />, offset);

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

const Star = ({ fill = white, r = 9 }: { fill?: string; r?: number }) => (
  <path
    d={`M0 ${-r}L${r * 0.3} ${-r * 0.3} ${r} 0 ${r * 0.3} ${r * 0.3} 0 ${r} ${-r * 0.3} ${r * 0.3} ${-r} 0 ${-r * 0.3} ${-r * 0.3}Z`}
    fill={fill}
  />
);

const Rosette = ({ a = white, b = ink }: { a?: string; b?: string }) => (
  <>
    {dots(8, 11, 3, a)}
    <circle r={5} fill={b} />
  </>
);

export const MOTIFS = {
  /** GuardianAI: the watching eye, a rotor for an iris. */
  eye: {
    ground: laterite,
    figure: (
      <>
        {ring(18, 41, () => (
          <path d="M-3.4 0 0-13 3.4 0Z" fill={sun} />
        ))}
        <path d="M-54 0Q0-50 54 0 0 50-54 0Z" fill={ink} />
        <path d="M-46 0Q0-39 46 0 0 39-46 0Z" fill={white} />
        <circle r={18} fill={laterite} stroke={ink} strokeWidth={4} />
        {ring(4, 8, () => <ellipse rx={3.6} ry={8} fill={white} />, 45)}
        <circle r={3.4} fill={ink} />
        <circle cx={-32} r={3} fill={ink} />
        <circle cx={32} r={3} fill={ink} />
      </>
    ),
    filler: <Rosette />,
  },
  /** AgroShield: a leaf held inside a shield. */
  shield: {
    ground: palm,
    pitch: 98,
    figure: (
      <>
        <path d="M0-54C16-44 32-42 46-42 48-2 34 34 0 54-34 34-48-2-46-42-32-42-16-44 0-54Z" fill={ink} />
        <path d="M0-45C14-37 27-35 38-35 39-1 27 28 0 44-27 28-39-1-38-35-27-35-14-37 0-45Z" fill={sun} />
        <path d="M0-34C22-14 22 12 0 34-22 12-22-14 0-34Z" fill={palm} stroke={ink} strokeWidth={4} />
        <path d="M0-26V34M0-10 9-19M0 2 12-9M0 14 11 3M0-10-9-19M0 2-12-9M0 14-11 3" stroke={white} strokeWidth={3} strokeLinecap="round" fill="none" />
        {[-28, 28].map((x) => [-24, -12, 0].map((y) => <circle key={`${x}${y}`} cx={x} cy={y} r={2.6} fill={ink} />))}
      </>
    ),
    filler: <><circle r={12} fill={white} /><circle r={7} fill={laterite} /></>,
  },
  /** Akomagni: spirals, one thread wound into many workflows. */
  spiral: {
    ground: aqua,
    figure: (
      <>
        <circle r={50} fill={ink} />
        <path
          d="M0 0C6-8 16 0 12 10 6 24-14 20-19 6-25-14-6-29 11-26 33-21 38 4 28 21 14 42-16 40-30 23"
          stroke={white} strokeWidth={7} strokeLinecap="round" fill="none"
        />
        {dots(22, 45, 2.1, sun)}
        {ring(22, 53, () => <circle r={4.4} fill={ink} />)}
        <circle r={4} fill={laterite} />
      </>
    ),
    filler: <Star fill={laterite} r={15} />,
  },
  /** Cɔna: cowries, the first money of the coast. */
  cowrie: {
    ground: rose,
    figure: (
      <>
        {[-26, 26].map((x, i) => (
          <g key={x} transform={`translate(${x} 0) rotate(${i ? 14 : -14})`}>
            <ellipse rx={22} ry={34} fill={ink} />
            <ellipse rx={17.5} ry={29} fill={white} />
            <path d="M0-23C-6-10 6 8 0 23" stroke={ink} strokeWidth={4.6} fill="none" strokeLinecap="round" />
            <path d="M-8-14H-3M-8-5H-3M-8 4H-2M-7 13H-1M8-14H2M9-5H4M9 4H5M8 13H4" stroke={ink} strokeWidth={2.6} strokeLinecap="round" />
          </g>
        ))}
        <path d="M-10-46 0-54 10-46M-10 46 0 54 10 46" stroke={ink} strokeWidth={5} fill="none" strokeLinejoin="round" />
      </>
    ),
    filler: <><circle r={13} fill={sun} stroke={ink} strokeWidth={4} /><circle r={4} fill={ink} /></>,
  },
  /** AkomagniAutomate: three agents turning around one task. */
  trefoil: {
    ground: sun,
    figure: (
      <>
        {ring(3, 25, (i) => (
          <>
            <circle r={24} fill={ink} />
            <circle r={18.5} fill={[laterite, palm, white][i]} />
            <circle r={10} fill={ink} />
            <circle r={5} fill={sun} />
          </>
        ))}
        <circle r={11} fill={white} stroke={ink} strokeWidth={4} />
      </>
    ),
    filler: <>{dots(6, 9, 2.8, ink)}<circle r={3} fill={laterite} /></>,
  },
  /** OjuSmart: "ojú", the eye, seen through stacked lenses. */
  lens: {
    ground: ink,
    figure: (
      <>
        {[54, 43, 32, 21].map((s, i) => (
          <path key={s} d={`M0${-s}L${s} 0 0 ${s} ${-s} 0Z`} fill={[white, laterite, white, aqua][i]} />
        ))}
        <circle r={10} fill={ink} />
        <circle r={4} fill={white} />
        {ring(4, 37.5, () => <circle r={2.6} fill={ink} />, 45)}
      </>
    ),
    filler: <Star fill={sun} r={12} />,
  },
  /** Ubuntu Aire Lab: aircraft parked nose-in around a stand. */
  apron: {
    ground: aqua,
    figure: (
      <>
        <circle r={52} fill={white} />
        {ring(5, 32, (i) => (
          <g transform="rotate(180) scale(.42)">
            <WaxPlane body={i % 2 ? palm : laterite} accent={white} />
          </g>
        ))}
        <circle r={11} fill={ink} />
        <circle r={5} fill={sun} />
        {dots(30, 52, 2, ink)}
      </>
    ),
    filler: <path d="M-12 0H12M0-12V12" stroke={ink} strokeWidth={6} />,
  },
  /** Scholarway: one path that keeps forking. */
  fork: {
    ground: palm,
    figure: (
      <>
        <path d="M0 50V16M0 16C0-4-30-2-30-26M0 16C0-4 30-2 30-26M-30-20C-30-34-46-34-46-46M-30-20C-30-34-15-34-15-46M30-20C30-34 46-34 46-46M30-20C30-34 15-34 15-46" stroke={ink} strokeWidth={13} fill="none" strokeLinecap="round" />
        <path d="M0 50V16M0 16C0-4-30-2-30-26M0 16C0-4 30-2 30-26M-30-20C-30-34-46-34-46-46M-30-20C-30-34-15-34-15-46M30-20C30-34 46-34 46-46M30-20C30-34 15-34 15-46" stroke={white} strokeWidth={6} fill="none" strokeLinecap="round" />
        {[-46, -15, 15, 46].map((x, i) => <circle key={x} cx={x} cy={-46} r={7} fill={i === 2 ? sun : laterite} stroke={ink} strokeWidth={3} />)}
      </>
    ),
    filler: <Rosette a={sun} b={white} />,
  },
  /** HordVoice: the gramophone record, a classic of West African wax. */
  record: {
    ground: sun,
    figure: (
      <>
        <circle r={54} fill={ink} />
        {[47, 39, 31].map((r) => <circle key={r} r={r} fill="none" stroke={white} strokeWidth={2.6} strokeDasharray={r === 39 ? "3 5" : undefined} />)}
        <circle r={22} fill={laterite} />
        <path d="M-11 0V0M-5.5-6V6M0-11V11M5.5-6V6M11 0V0" stroke={white} strokeWidth={3.6} strokeLinecap="round" />
      </>
    ),
    filler: <>{ring(8, 11, () => <path d="M-3 0 0-8 3 0Z" fill={ink} />)}<circle r={7} fill={laterite} /></>,
  },
  /** Kifabank: linked rings, separate services holding together. */
  chain: {
    ground: palm,
    pitch: 108,
    figure: (
      <>
        {[[-22, -22], [22, -22], [22, 22], [-22, 22]].map(([x, y]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y})`}>
            <circle r={24} fill="none" stroke={ink} strokeWidth={15} />
            <circle r={24} fill="none" stroke={sun} strokeWidth={7.5} />
            <circle r={24} fill="none" stroke={ink} strokeWidth={2} strokeDasharray="2 5.5" />
            <circle r={6} fill={white} />
          </g>
        ))}
      </>
    ),
    filler: <circle r={6} fill={laterite} />,
  },
  /** SCAI Tutor: open books, after the "ABC" school cloths. */
  book: {
    ground: laterite,
    pitch: 112,
    figure: (
      <>
        <path d="M0-26C-16-40-38-40-54-32V28C-38 20-16 20 0 34 16 20 38 20 54 28V-32C38-40 16-40 0-26Z" fill={ink} />
        <path d="M-4-19C-18-31-36-31-47-26V18C-34 13-16 14-4 24ZM4-19C18-31 36-31 47-26V18C34 13 16 14 4 24Z" fill={white} />
        <path d="M-39-14C-30-17-20-15-12-8M-39-3C-30-6-20-4-12 3M39-14C30-17 20-15 12-8M39-3C30-6 20-4 12 3M-39 8C-30 5-20 7-12 14M39 8C30 5 20 7 12 14" stroke={laterite} strokeWidth={3.6} fill="none" strokeLinecap="round" />
      </>
    ),
    filler: <Star fill={sun} r={16} />,
  },
  /** SCAI API: drawers of a school cabinet. */
  drawers: {
    ground: white,
    pitch: 110,
    figure: (
      <>
        {[-38, 0, 38].map((y, i) => (
          <g key={y} transform={`translate(0 ${y})`}>
            <path d="M-46-15H46L54 0 46 15H-46L-54 0Z" fill={[palm, ink, laterite][i]} />
            {[-30, -15, 0, 15, 30].map((x) => <circle key={x} cx={x} r={4.4} fill={i === 1 ? sun : white} />)}
          </g>
        ))}
      </>
    ),
    filler: <path d="M0-12 7 0 0 12-7 0Z" fill={ink} />,
  },
  /** Idile: "ìdílé", the household; huts gathered around a court. */
  household: {
    ground: laterite,
    figure: (
      <>
        <circle r={24} fill={ink} />
        {dots(10, 18, 2.4, white)}
        <circle r={10} fill={sun} />
        {ring(6, 38, (i) => (
          <>
            <path d="M-15 2 0-17 15 2Z" fill={ink} />
            <path d="M-9-1 0-12 9-1Z" fill={sun} />
            <path d="M-10 1H10V14H-10Z" fill={i % 2 ? white : aqua} stroke={ink} strokeWidth={3} />
            <path d="M-3 14V7H3V14" fill={ink} />
          </>
        ))}
      </>
    ),
    filler: <circle r={5} fill={white} />,
  },
  /** IJEAF: basket weave, the market of makers. */
  basket: {
    ground: ink,
    pitch: CELL,
    figure: (
      <>
        {[[-30, -30, 0], [30, -30, 90], [30, 30, 0], [-30, 30, 90]].map(([x, y, r]) => (
          <g key={`${x}${y}`} transform={`translate(${x} ${y}) rotate(${r})`}>
            {[-20, -7, 7, 20].map((o, i) => <rect key={o} x={-27} y={o - 5} width={54} height={10} rx={5} fill={r ? [palm, white, white, palm][i] : [sun, laterite, laterite, sun][i]} />)}
          </g>
        ))}
      </>
    ),
  },
  /** HordMaps: pins dropped on contour lines. */
  pin: {
    ground: aqua,
    figure: (
      <>
        {[54, 44, 34].map((r) => <circle key={r} r={r} fill="none" stroke={white} strokeWidth={4} />)}
        <path d="M0 44C-14 20-30 6-30-13A30 30 0 0 1 30-13C30 6 14 20 0 44Z" fill={ink} />
        <path d="M0 32C-11 13-23 3-23-13A23 23 0 0 1 23-13C23 3 11 13 0 32Z" fill={laterite} />
        <circle cy={-13} r={12} fill={white} />
        <circle cy={-13} r={5} fill={ink} />
      </>
    ),
    filler: <circle r={5} fill={ink} />,
  },
  /** Any project added later from the admin. */
  seed: {
    ground: sun,
    figure: (
      <>
        {ring(8, 30, (i) => <ellipse rx={9} ry={20} fill={i % 2 ? palm : laterite} stroke={ink} strokeWidth={4} />)}
        <circle r={13} fill={white} stroke={ink} strokeWidth={4} />
        <circle r={5} fill={ink} />
      </>
    ),
    filler: <Rosette a={ink} b={laterite} />,
  },
} satisfies Record<string, Motif>;

export type MotifName = keyof typeof MOTIFS;
