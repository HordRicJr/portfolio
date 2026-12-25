import type { ReactNode } from "react";
import { DYE, WaxPlane, type Motif } from "./motifs";

const { ink, white, laterite, palm, sun, aqua, rose } = DYE;

const turn = (n: number, render: (i: number) => ReactNode, offset = 0) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${(360 / n) * i + offset})`}>
      {render(i)}
    </g>
  ));

const star = (outer: number, inner: number, points = 5) =>
  `M${Array.from({ length: points * 2 }, (_, i) => {
    const angle = (Math.PI * i) / points;
    const radius = i % 2 ? inner : outer;
    return `${(Math.sin(angle) * radius).toFixed(1)} ${(-Math.cos(angle) * radius).toFixed(1)}`;
  }).join("L")}Z`;

/** The Christmas tree of the coast: a coconut palm hung with balls, a star at its top. */
export const CHRISTMAS: Motif = {
  ground: laterite,
  pitch: 100,
  figure: (
    <>
      <circle r={49} fill="none" stroke={white} strokeWidth={8} strokeLinecap="round" strokeDasharray="0 12.83" />
      <circle r={46} fill={ink} />
      <circle r={41} fill={sun} />
      <g stroke={ink} strokeWidth={3} strokeLinejoin="round" strokeLinecap="round">
        <path d="M-24 36C-14 27 14 27 24 36 10 43-10 43-24 36Z" fill={white} />
        <path d="M-5 33C-2 20-3 6-3-8H4C4 6 4 20 7 33Z" fill={laterite} />
        <path d="M-2 24H5M-3 14H4M-3 4H4" />
        <path d="M0-10C-8-24-24-26-35-14-24-17-16-14-9-7-22-9-32 0-32 13-24 3-14-3 0-8Z" fill={palm} />
        <path d="M0-10C8-24 24-26 35-14 24-17 16-14 9-7 22-9 32 0 32 13 24 3 14-3 0-8Z" fill={palm} />
        <path d="M0-8C-9-3-15 6-13 18-7 9-2 3 0-8ZM0-8C9-3 15 6 13 18 7 9 2 3 0-8Z" fill={palm} />
        {([[-33, -9, rose], [-30, 17, white], [-13, 22, aqua], [13, 22, rose], [30, 17, white], [33, -9, aqua]] as const).map(
          ([x, y, fill]) => (
            <circle key={`${x}${y}`} cx={x} cy={y} r={4.8} fill={fill} />
          ),
        )}
        <path d={star(13, 5.6)} transform="translate(0 -22)" fill={white} />
      </g>
    </>
  ),
  filler: (
    <>
      <path d={star(20, 8, 8)} fill={white} />
      <circle r={6} fill={palm} />
    </>
  ),
};

/** The bow that holds the wrapping. */
export function Bow() {
  return (
    <g stroke={ink} strokeWidth={5} strokeLinejoin="round">
      <path d="M-6 6-34 62-18 58-10 74 10 10ZM6 6 34 62 18 58 10 74-10 10Z" fill={palm} />
      <path d="M0 0C-24-44-78-46-80-14-82 22-30 24 0 0ZM0 0C24-44 78-46 80-14 82 22 30 24 0 0Z" fill={palm} />
      <path d="M-18-6C-36-22-60-26-62-13-62 0-38 4-18-6ZM18-6C36-22 60-26 62-13 62 0 38 4 18-6Z" fill={ink} />
      <rect x={-16} y={-17} width={32} height={34} rx={9} fill={sun} />
    </g>
  );
}

const BURSTS = [
  [sun, white],
  [rose, sun],
  [aqua, white],
  [laterite, sun],
] as const;

/** A firework, printed bead by bead. */
function Burst({ colors: [main, tip] }: { colors: readonly [string, string] }) {
  return (
    <>
      {turn(12, (i) => (
        <>
          <path d={i % 2 ? "M0-26V-56" : "M0-26V-76"} stroke={main} strokeWidth={6} strokeLinecap="round" />
          <circle cy={i % 2 ? -69 : -91} r={i % 2 ? 4.5 : 6.5} fill={tip} />
        </>
      ))}
      {turn(12, () => <circle cy={-42} r={3.4} fill={tip} />, 15)}
      <path d={star(20, 9, 8)} fill={tip} />
      <circle r={5} fill={ink} />
    </>
  );
}

const SKY = { width: 1600, height: 1000, x: 232, y: 200 };

const SHOTS = Array.from({ length: 8 }, (_, column) =>
  Array.from({ length: 6 }, (_, row) => {
    const x = column * SKY.x;
    const y = row * SKY.y + (column % 2 ? 0 : SKY.y / 2);
    return { x, y, colors: (column * 2 + row) % BURSTS.length, away: Math.hypot(x - SKY.width / 2, y - SKY.height / 2) };
  }),
).flat();

/** Midnight in Lomé: a plane climbs, and the cloth fills with fireworks from the middle out. */
export function NightCloth({ className }: { className: string }) {
  return (
    <svg
      className={className}
      viewBox={`0 0 ${SKY.width} ${SKY.height}`}
      preserveAspectRatio="xMidYMid slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        {BURSTS.map((colors, i) => (
          <g key={i} id={`burst-${i}`}>
            <Burst colors={colors} />
          </g>
        ))}
      </defs>
      <rect width={SKY.width} height={SKY.height} fill={ink} />
      {SHOTS.map(({ x, y, colors, away }) => (
        <g key={`${x}-${y}`} transform={`translate(${x} ${y})`}>
          <g className="night__burst" style={{ animationDelay: `${(0.7 + away / 700).toFixed(2)}s` }}>
            <use href={`#burst-${colors}`} />
          </g>
          {/* Seeds in the hollows, like stars. */}
          <circle cx={SKY.x / 2} cy={-SKY.y / 4} r={3.5} fill={white} />
          <circle cx={SKY.x / 2} cy={SKY.y / 4} r={3.5} fill={white} />
        </g>
      ))}
      <g transform={`translate(${SKY.width / 2} ${SKY.height + 160}) scale(1.9)`}>
        <g className="night__plane">
          <path d="M-19 26V900M19 26V900" stroke={white} strokeWidth={5} strokeDasharray="22 14" />
          <WaxPlane />
        </g>
      </g>
    </svg>
  );
}
