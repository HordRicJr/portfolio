import { CELL, MOTIFS, type Motif, type MotifName } from "./motifs";

type Props = {
  motif: MotifName | Motif;
  /** Must be unique on the page: it names the SVG pattern. */
  id: string;
  /** Rendered size of one motif, in px. */
  size?: number;
  className?: string;
};

/** A length of printed cloth filling its parent. Decorative. */
export function Cloth({ motif, id, size = 104, className }: Props) {
  const { ground, figure, filler, pitch = 94 }: Motif = typeof motif === "string" ? MOTIFS[motif] : motif;
  const half = CELL / 2;
  const width = pitch * 2;
  const patternId = `cloth-${id}`;
  // Centroids of the triangles formed by three neighbouring figures.
  const gaps = [
    [pitch * (7 / 6), half],
    [pitch * (11 / 6), half],
    [pitch / 6, 0],
    [pitch / 6, CELL],
    [pitch * (5 / 6), 0],
    [pitch * (5 / 6), CELL],
  ];

  return (
    <svg className={className} width="100%" height="100%" aria-hidden focusable="false">
      <defs>
        <pattern
          id={patternId}
          width={width}
          height={CELL}
          patternUnits="userSpaceOnUse"
          patternTransform={`scale(${size / CELL})`}
        >
          <rect width={width} height={CELL} fill={ground} />
          {filler
            ? gaps.map(([x, y]) => (
                <g key={`${x}-${y}`} transform={`translate(${x} ${y}) scale(.6)`}>
                  {filler}
                </g>
              ))
            : null}
          {[-1, 0, 1].map((k) => (
            <g key={k}>
              <g transform={`translate(${pitch / 2 + k * width} ${half})`}>{figure}</g>
              <g transform={`translate(${pitch * 1.5 + k * width} 0)`}>{figure}</g>
              <g transform={`translate(${pitch * 1.5 + k * width} ${CELL})`}>{figure}</g>
            </g>
          ))}
        </pattern>
      </defs>
      <rect width="100%" height="100%" fill={`url(#${patternId})`} />
    </svg>
  );
}
