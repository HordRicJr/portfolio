import { DYE, WaxPlane } from "./wax";

const { ink, white, palm, sun } = DYE;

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

/** The night sky: its size, and the distance between two fireworks. */
export const SKY = { width: 1600, height: 1000, x: 232, y: 200 };

/** Kinds of fireworks: burst-0.svg to burst-3.svg. */
export const BURST_KINDS = 4;

const SHOTS = Array.from({ length: 8 }, (_, column) =>
  Array.from({ length: 6 }, (_, row) => {
    const x = column * SKY.x;
    const y = row * SKY.y + (column % 2 ? 0 : SKY.y / 2);
    return { x, y, kind: (column * 2 + row) % BURST_KINDS, away: Math.hypot(x - SKY.width / 2, y - SKY.height / 2) };
  }),
).flat();

/** Midnight in Lomé: a plane climbs, and the cloth fills with fireworks from the middle out. */
export function NightCloth() {
  return (
    <div className="night" aria-hidden>
      <div className="night__sky">
        {SHOTS.map(({ x, y, kind, away }) => (
          <i
            key={`${x}-${y}`}
            className="night__burst"
            style={{
              left: `${(x / SKY.width) * 100}%`,
              top: `${(y / SKY.height) * 100}%`,
              backgroundImage: `url(/wax/burst-${kind}.svg)`,
              animationDelay: `${(0.7 + away / 700).toFixed(2)}s`,
            }}
          />
        ))}
        <span className="night__plane">
          <svg viewBox="-50 -50 100 1000" focusable="false">
            <path d="M-19 26V900M19 26V900" stroke={white} strokeWidth={5} strokeDasharray="22 14" />
            <WaxPlane />
          </svg>
        </span>
      </div>
    </div>
  );
}
