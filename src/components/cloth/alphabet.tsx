import type { ReactNode } from "react";
import { DYE, WaxPlane } from "./motifs";

const { ink, white, laterite, palm, sun, aqua, rose } = DYE;

export type LetterMotif = {
  /** Colour of the disc behind the drawing. */
  disc: string;
  /** Drawn around (0,0), within 40 units; outlined in ink by default. */
  art: ReactNode;
};

const around = (n: number, radius: number, render: (i: number) => ReactNode, offset = 0) =>
  Array.from({ length: n }, (_, i) => (
    <g key={i} transform={`rotate(${(360 / n) * i + offset}) translate(0 ${-radius})`}>
      {render(i)}
    </g>
  ));

/** A stroke printed over a wider ink one, for limbs, stems and arcs. */
const Cord = ({ d, color, width }: { d: string; color: string; width: number }) => (
  <>
    <path d={d} fill="none" strokeWidth={width + 7} />
    <path d={d} fill="none" stroke={color} strokeWidth={width} />
  </>
);

/**
 * The wax alphabet: one drawing per letter, in order from A to Z. Each one starts
 * with its letter in French and in English; the words are in the message files.
 */
export const ALPHABET: LetterMotif[] = [
  // A: avion, aeroplane
  { disc: laterite, art: <g transform="rotate(45) scale(.86)"><WaxPlane /></g> },
  // B: baobab
  {
    disc: sun,
    art: (
      <>
        <path d="M-27 36H27" />
        <path d="M-13 36C-8 22-14 10-15-2L-29-14-23-20-9-9-11-27H-4L1-12 7-28H13L10-9 23-20 29-14 15-2C14 10 8 22 13 36Z" fill={laterite} />
        <path d="M-4 30V6M5 30V12" stroke={white} strokeWidth={3} />
        {[[-28, -19, 9], [-9, -30, 10], [11, -30, 10], [29, -19, 9]].map(([x, y, r]) => (
          <circle key={x} cx={x} cy={y} r={r} fill={palm} />
        ))}
      </>
    ),
  },
  // C: cauri, cowrie
  {
    disc: rose,
    art: (
      <>
        <ellipse rx={27} ry={37} fill={white} transform="rotate(16)" />
        <g transform="rotate(16)">
          <path d="M1-29C-9-12 9 10-1 29" strokeWidth={6} fill="none" />
          <path d="M-13-19H-7M-15-9H-8M-14 1H-6M-12 11H-4M-10 21H-3M4-19H11M3-9H14M6 1H15M7 11H14M5 21H11" strokeWidth={3.4} />
        </g>
      </>
    ),
  },
  // D: djembé
  {
    disc: aqua,
    art: (
      <>
        <path d="M-26-26C-26-4-10 2-9 12L-16 36H16L9 12C10 2 26-4 26-26Z" fill={laterite} />
        <path d="M-23-14-15-2-8-16 0 3 8-16 15-2 23-14" stroke={sun} strokeWidth={3.4} fill="none" />
        <path d="M-9 13H9" strokeWidth={6} />
        <path d="M-7 24V31M0 22V31M7 24V31" stroke={white} strokeWidth={3} />
        <ellipse cy={-27} rx={26} ry={9} fill={white} />
      </>
    ),
  },
  // E: éléphant
  {
    disc: sun,
    art: (
      <>
        <path d="M-12-26C-32-36-42-18-37 0-33 13-20 12-12 2ZM12-26C32-36 42-18 37 0 33 13 20 12 12 2Z" fill={aqua} />
        <path d="M-15-19C-28-22-31-10-28-1M15-19C28-22 31-10 28-1" stroke={rose} strokeWidth={5} fill="none" />
        <path d="M-9 10-19 24-6 19ZM9 10 19 24 6 19Z" fill={white} strokeWidth={3} />
        <path d="M0-32C15-32 20-20 18-7 16 4 9 8 8 16 7 24 10 27 16 25 18 33 10 39 2 35-8 30-6 20-8 13-9 7-16 4-18-7-20-20-15-32 0-32Z" fill={aqua} />
        <path d="M-5 15H4M-4 22H5" strokeWidth={2.6} />
        <circle cx={-9} cy={-9} r={2.6} fill={ink} />
        <circle cx={9} cy={-9} r={2.6} fill={ink} />
      </>
    ),
  },
  // F: fleur, flower
  {
    disc: palm,
    art: (
      <>
        {around(8, 24, (i) => <path d="M0 16C-14 4-11-15 0-15S14 4 0 16Z" fill={i % 2 ? white : rose} />)}
        <circle r={12} fill={sun} />
        {around(6, 6, () => <circle r={0.6} />)}
      </>
    ),
  },
  // G: gecko
  {
    disc: white,
    art: (
      <g transform="rotate(24)">
        <Cord d="M-3-13-18-17-22-29M3-13 18-8 26-17M-2 9-17 7-24 19M2 9 16 14 25 6" color={palm} width={4} />
        <Cord d="M0-16C7-6-6 4 0 14 5 25-12 26-10 37" color={palm} width={9} />
        <path d="M0-40C9-40 12-28 7-18 4-13-4-13-7-18-12-28-9-40 0-40Z" fill={palm} />
        <circle cx={-5} cy={-28} r={1.6} fill={sun} stroke={sun} />
        <circle cx={5} cy={-28} r={1.6} fill={sun} stroke={sun} />
        <path d="M1-8V-7M1 2V3M1 13V14" stroke={sun} strokeWidth={5} />
      </g>
    ),
  },
  // H: hutte, hut
  {
    disc: laterite,
    art: (
      <>
        <path d="M-24-4H24V34H-24Z" fill={white} />
        <path d="M-22 6-17 14-12 6M22 6 17 14 12 6M-22 20-17 28-12 20M22 20 17 28 12 20" strokeWidth={3} fill={palm} />
        <path d="M-8 34V14C-8 4 8 4 8 14V34Z" fill={ink} />
        <path d="M0-40 38 0C24 6-24 6-38 0Z" fill={sun} />
        <path d="M0-28V-1M-8-20-17-1M8-20 17-1" strokeWidth={3} fill="none" />
      </>
    ),
  },
  // I: île, island
  {
    disc: aqua,
    art: (
      <>
        <circle cx={22} cy={-20} r={9} fill={laterite} />
        <path d="M-32 24C-22 6 22 6 32 24Z" fill={sun} />
        <Cord d="M-1 13C-1 0-7-6-8-17" color={laterite} width={4} />
        <path d="M-8-18C-12-32-26-34-34-24-24-26-16-24-8-18-20-18-28-10-28 0-22-8-14-14-8-18 2-14 8-8 10 1 14-10 6-20-8-18 0-26 8-28 16-24 10-36-4-36-8-18Z" fill={palm} strokeWidth={3} />
        <path d="M-36 25Q-27 17-18 25T0 25 18 25 36 25M-24 35Q-16 28-8 35T8 35 24 35" stroke={white} strokeWidth={4.6} fill="none" />
      </>
    ),
  },
  // J: jarre, jar
  {
    disc: palm,
    art: (
      <>
        <path d="M-10-28C-9-20-14-17-21-12-36 0-32 24-13 36H13C32 24 36 0 21-12 14-17 9-20 10-28Z" fill={laterite} />
        <path d="M-16-37H16V-28H-16Z" fill={sun} />
        <path d="M-28 6H28M-25 23H25" strokeWidth={3} />
        <path d="M-25 18-18 10-11 18-4 10 4 18 11 10 18 18 25 10" stroke={white} fill="none" />
        <path d="M-14-6H-13M0-6H1M14-6H15" stroke={sun} strokeWidth={6} />
      </>
    ),
  },
  // K: kora
  {
    disc: rose,
    art: (
      <g transform="rotate(20)">
        <path d="M-13-6V26M13-6V26" strokeWidth={6} />
        <circle cy={16} r={23} fill={sun} />
        <circle cy={16} r={5} fill={ink} />
        <Cord d="M0-38V-8" color={white} width={5} />
        <path d="M-5-32H5M-5-24H5M-5-16H5" strokeWidth={3.4} />
        <path d="M-3-14-9 16M3-14 9 16M-3-22-14 16M3-22 14 16" strokeWidth={1.8} />
        <path d="M-16 17H-7M7 17H16" stroke={laterite} strokeWidth={5} />
      </g>
    ),
  },
  // L: lion
  {
    disc: white,
    art: (
      <>
        {around(14, 26, (i) => <path d="M0 14C-10 4-7-13 0-13S10 4 0 14Z" fill={i % 2 ? sun : laterite} strokeWidth={3.4} />)}
        <circle r={22} fill={sun} />
        <path d="M-7 5H7L0 12Z" fill={ink} />
        <path d="M0 12C-1 17-8 17-9 13M0 12C1 17 8 17 9 13" fill="none" strokeWidth={3} />
        <circle cx={-9} cy={-5} r={2.4} fill={ink} />
        <circle cx={9} cy={-5} r={2.4} fill={ink} />
      </>
    ),
  },
  // M: mangue, mango
  {
    disc: aqua,
    art: (
      <>
        <path d="M6-22C26-20 37 0 27 18 17 36-10 40-24 25-38 9-27-10-13-12-4-13-4-24 6-22Z" fill={sun} />
        <path d="M-25 21C-34 10-28-4-15-7-22 4-20 18-12 28-18 28-22 25-25 21Z" fill={laterite} stroke="none" />
        <path d="M17-8C23-3 25 4 23 11" stroke={white} fill="none" />
        <path d="M6-22C6-29 4-33 0-37" fill="none" strokeWidth={5} />
        <path d="M5-26C12-40 26-40 35-32 28-20 14-18 5-26Z" fill={palm} />
      </>
    ),
  },
  // N: nid, nest
  {
    disc: palm,
    art: (
      <>
        {[[-15, -7, -12], [15, -7, 12], [0, -11, 0]].map(([x, y, r]) => (
          <g key={x} transform={`translate(${x} ${y}) rotate(${r})`}>
            <ellipse rx={11} ry={15} fill={x ? white : aqua} />
            <path d="M-3-5H-2M4-1H5M-2 3H-1" strokeWidth={3} />
          </g>
        ))}
        <path d="M-37-2C-30 6 30 6 37-2 37 22 20 36 0 36S-37 22-37-2Z" fill={sun} />
        <path d="M-29 10-15 6M-9 14 5 8M12 13 27 7M-24 21-10 17M-3 24 12 18M17 22 24 19M-9 30 5 28" stroke={laterite} strokeWidth={3.4} />
      </>
    ),
  },
  // O: orange
  {
    disc: laterite,
    art: (
      <>
        <circle r={37} fill={sun} />
        <circle r={29} fill={white} stroke="none" />
        {around(8, 0, () => <path d="M0-5-8-23C-4-27 4-27 8-23Z" fill={sun} stroke={sun} strokeWidth={3} />, 22.5)}
        {around(4, 17, () => <path d="M0-3V2" strokeWidth={3} />, 22.5)}
      </>
    ),
  },
  // P: pirogue
  {
    disc: rose,
    art: (
      <>
        <path d="M0 8V-38" strokeWidth={5} />
        <path d="M4-36C22-28 30-14 31 0H4Z" fill={white} />
        <path d="M5-20 23-18M5-10H28" stroke={laterite} strokeWidth={4} />
        <path d="M-5-28V0H-24C-22-12-15-22-5-28Z" fill={sun} />
        <path d="M-41 0C-24 9 24 9 41 0 36 18 24 24 0 24S-36 18-41 0Z" fill={palm} />
        <path d="M-24 10-18 18-12 10M-6 11 0 19 6 11M12 10 18 18 24 10" fill={white} stroke="none" />
        <path d="M-32 30Q-24 23-16 30T0 30 16 30 32 30" stroke={white} strokeWidth={4.4} fill="none" />
      </>
    ),
  },
  // Q: quatre-feuilles, quatrefoil
  {
    disc: sun,
    art: (
      <>
        {around(4, 19, () => <circle r={18} fill={white} />, 45)}
        {around(4, 20, (i) => <circle r={9.5} fill={i % 2 ? palm : laterite} />, 45)}
        {around(4, 33, () => <circle r={3.4} fill={ink} />)}
        <path d="M0-14 14 0 0 14-14 0Z" fill={aqua} />
        <circle r={3} fill={ink} />
      </>
    ),
  },
  // R: radio
  {
    disc: aqua,
    art: (
      <g transform="scale(.9)">
        <path d="M14-18 30-38" strokeWidth={4.6} />
        <circle cx={30} cy={-38} r={2.4} fill={white} />
        <path d="M-22-18V-27H6V-18" fill="none" />
        <rect x={-38} y={-18} width={76} height={46} rx={5} fill={laterite} />
        <circle cx={-17} cy={5} r={15} fill={sun} />
        <circle cx={-17} cy={5} r={5.5} fill={ink} />
        <rect x={5} y={-10} width={26} height={12} fill={white} />
        <path d="M13-9V-1" stroke={laterite} strokeWidth={3} />
        <circle cx={11} cy={15} r={4.6} fill={white} />
        <circle cx={26} cy={15} r={4.6} fill={white} />
        <path d="M-26 32H-20M20 32H26" strokeWidth={6} />
      </g>
    ),
  },
  // S: soleil, sun
  {
    disc: palm,
    art: (
      <>
        {around(12, 22, (i) => <path d={i % 2 ? "M-6 0 0-12 6 0Z" : "M-7 0 0-19 7 0Z"} fill={i % 2 ? white : sun} />)}
        <circle r={21} fill={sun} />
        <circle r={12} fill={laterite} />
        <path d="M0 0C3-4 7 0 4 4 0 8-7 5-6-2" fill="none" stroke={white} strokeWidth={3} />
      </>
    ),
  },
  // T: tortue, tortoise
  {
    disc: sun,
    art: (
      <g transform="rotate(-20)">
        <path d="M0 26-4 40H4Z" fill={aqua} />
        <ellipse cy={-31} rx={8} ry={10} fill={aqua} />
        {around(4, 29, () => <ellipse rx={7} ry={10} fill={aqua} />, 48)}
        <ellipse rx={25} ry={27} fill={palm} />
        <path d="M0-14 12-7V7L0 14-12 7V-7Z" fill={white} />
        <path d="M0-14V-26M12-7 22-13M12 7 22 13M0 14V26M-12 7-22 13M-12-7-22-13" stroke={white} strokeWidth={3} />
        <circle r={4} fill={laterite} stroke="none" />
      </g>
    ),
  },
  // U: ubuntu, people holding hands
  {
    disc: laterite,
    art: (
      <>
        <circle r={22} fill="none" strokeWidth={9} />
        <circle r={22} fill="none" stroke={white} strokeWidth={2.6} />
        {around(6, 24, (i) => (
          <>
            <path d="M-9 12C-9-6 9-6 9 12Z" fill={[white, sun, aqua][i % 3]} strokeWidth={3.4} />
            <circle cy={-8} r={6.4} fill={[white, sun, aqua][i % 3]} strokeWidth={3.4} />
          </>
        ))}
        <circle r={7} fill={sun} />
      </>
    ),
  },
  // V: volcan, volcano
  {
    disc: aqua,
    art: (
      <g transform="scale(.9)">
        <Cord d="M0-12V-34M-6-14C-8-24-14-28-22-26M6-14C8-24 14-28 22-26" color={sun} width={5} />
        <path d="M-12-10H12L36 32H-36Z" fill={ink} />
        <path d="M-12-10H12L17 0C12 6 9-2 5 4 3 14-3 14-4 4-8-2-12 6-17 0Z" fill={laterite} strokeWidth={3} />
        <path d="M-22 24-15 14-8 24 0 14 8 24 15 14 22 24" stroke={white} strokeWidth={3.4} fill="none" />
      </g>
    ),
  },
  // W: Wi-Fi
  {
    disc: rose,
    art: (
      <g transform="translate(0 6)">
        <Cord d="M-32-14C-14-32 14-32 32-14" color={palm} width={6} />
        <Cord d="M-20 0C-9-11 9-11 20 0" color={sun} width={6} />
        <circle cy={18} r={9} fill={white} />
      </g>
    ),
  },
  // X: xylophone
  {
    disc: white,
    art: (
      <>
        <path d="M-36-18 36-8M-36 18 36 8" strokeWidth={5} />
        {[[-28, 30, laterite], [-14, 27, sun], [0, 24, palm], [14, 21, aqua], [28, 18, rose]].map(([x, h, fill]) => (
          <rect key={x} x={+x - 5.5} y={-h} width={11} height={+h * 2} rx={3} fill={String(fill)} strokeWidth={3.6} />
        ))}
        <path d="M-28-17V-16M-14-15V-14M0-13V-12M14-11V-10M28-9V-8M-28 17V16M-14 15V14M0 13V12M14 11V10M28 9V8" strokeWidth={4.6} />
      </>
    ),
  },
  // Y: yoyo, yo-yo
  {
    disc: sun,
    art: (
      <>
        <path d="M0-16V-26" strokeWidth={3.6} />
        <ellipse cy={-33} rx={6} ry={7} fill="none" strokeWidth={3.6} />
        <circle cy={9} r={28} fill={laterite} />
        <circle cy={9} r={19} fill={white} />
        <path d="M0-7 4 4H16L6 11 10 23 0 16-10 23-6 11-16 4H-4Z" fill={palm} strokeWidth={3} />
      </>
    ),
  },
  // Z: zémidjan, the motorbike taxi
  {
    disc: palm,
    art: (
      <>
        <path d="M-25 20-8 4H14L25 20" fill="none" strokeWidth={6} />
        {[-25, 25].map((x) => (
          <g key={x}>
            <circle cx={x} cy={22} r={12} fill={white} strokeWidth={6} />
            <circle cx={x} cy={22} r={2.4} fill={ink} />
          </g>
        ))}
        <path d="M-32 4C-24-2-10 0-4 2L14-4 19 4 8 18H-10Z" fill={laterite} />
        <path d="M14-4 10-14H19" fill="none" />
        <Cord d="M-10 2 2 6 0 18" color={aqua} width={4} />
        <path d="M-16 2C-18-12-12-20-4-20 0-14 2-6-4 4Z" fill={sun} />
        <path d="M-5-14 2-7 11-12" fill="none" strokeWidth={5} />
        <circle cx={-3} cy={-28} r={8.5} fill={white} />
        <path d="M-11.5-29C-11-40 5-40 5.5-29Z" fill={laterite} strokeWidth={3} />
      </>
    ),
  },
];

/** Default pen of the drawings. */
export function LetterArt({ letter }: { letter: number }) {
  return (
    <g fill={white} stroke={ink} strokeWidth={4} strokeLinejoin="round" strokeLinecap="round">
      {ALPHABET[letter].art}
    </g>
  );
}
