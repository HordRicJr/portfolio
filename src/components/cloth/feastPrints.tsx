import type { ReactNode } from "react";
import type { Motif } from "./motifs";
import { DYE } from "./wax";

/** The prints of the two feasts. Like motifs.tsx, only scripts/print-wax.tsx reads them. */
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

export const BURSTS = [
  [sun, white],
  [rose, sun],
  [aqua, white],
  [laterite, sun],
] as const;

/** A firework, printed bead by bead. */
export function Burst({ colors: [main, tip] }: { colors: readonly [string, string] }) {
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
