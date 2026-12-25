import { CELL, TILES, type TileName } from "./wax";

/** CSS that prints one of the images of public/wax over a whole surface. */
export function clothStyle(motif: TileName, size: number) {
  const { ground, pitch } = TILES[motif];
  return {
    backgroundColor: ground,
    backgroundImage: `url(/wax/${motif}.svg)`,
    // Whole pixels: a seam would show between two repeats otherwise.
    backgroundSize: `${Math.round((size * pitch * 2) / CELL)}px ${size}px`,
  };
}

type Props = {
  motif: TileName;
  /** Rendered size of one motif, in px. */
  size?: number;
  className?: string;
};

/** A length of printed cloth filling its parent. Decorative. */
export function Cloth({ motif, size = 104, className }: Props) {
  return <span className={`cloth ${className ?? ""}`} style={clothStyle(motif, size)} aria-hidden />;
}
