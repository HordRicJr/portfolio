import { ALPHABET, LetterArt } from "./alphabet";
import { DYE } from "./motifs";

/** One letter of the wax alphabet, on its own. */
export function Medallion({ letter }: { letter: number }) {
  return (
    <svg viewBox="-52 -52 104 104" aria-hidden focusable="false">
      <circle r={51} fill={DYE.ink} />
      <circle r={45} fill={ALPHABET[letter].disc} />
      <LetterArt letter={letter} />
    </svg>
  );
}
