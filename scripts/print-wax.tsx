/**
 * Draws every cloth of the site into public/wax: `npm run wax`.
 * As images, the prints cost the page nothing: drawn in it, they were nine tenths
 * of its elements and froze phones. A test checks that the images are up to date.
 */
import { mkdirSync, writeFileSync } from "node:fs";
import type { ReactNode } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import { BURSTS, Burst, CHRISTMAS } from "../src/components/cloth/feastPrints";
import { SKY } from "../src/components/cloth/feasts";
import { PLANES, SHEET } from "../src/components/cloth/heroPlanes";
import { Medallion } from "../src/components/cloth/Medallion";
import { MOTIFS, type Motif } from "../src/components/cloth/motifs";
import { CELL, DYE, TILES, WaxPlane, type TileName } from "../src/components/cloth/wax";

const svg = (width: number, height: number, children: ReactNode) =>
  renderToStaticMarkup(
    <svg xmlns="http://www.w3.org/2000/svg" width={width} height={height} viewBox={`0 0 ${width} ${height}`}>
      {children}
    </svg>,
  );

/** One repeat of a cloth: two columns, the second one half a cell lower. */
function tile({ figure, filler }: Motif, { ground, pitch }: { ground: string; pitch: number }) {
  const width = pitch * 2;
  const half = CELL / 2;
  const figures = [
    [pitch / 2, half],
    [pitch * 2.5, half],
    ...[0, CELL].flatMap((y) => [
      [pitch * 1.5, y],
      [-pitch / 2, y],
    ]),
  ];
  // Centroids of the triangles formed by three neighbouring figures.
  const gaps = [
    [pitch * (7 / 6), half],
    [pitch * (11 / 6), half],
    [pitch / 6, 0],
    [pitch / 6, CELL],
    [pitch * (5 / 6), 0],
    [pitch * (5 / 6), CELL],
  ];
  const at = (x: number, y: number) => `translate(${+x.toFixed(2)} ${y})`;
  return svg(
    width,
    CELL,
    <>
      <defs>
        <g id="figure">{figure}</g>
        {filler ? <g id="filler">{filler}</g> : null}
      </defs>
      <rect width={width} height={CELL} fill={ground} />
      {filler ? gaps.map(([x, y]) => <use key={`${x} ${y}`} href="#filler" transform={`${at(x, y)} scale(.6)`} />) : null}
      {figures.map(([x, y]) => (
        <use key={`${x} ${y}`} href="#figure" transform={at(x, y)} />
      ))}
    </>,
  );
}

function hero() {
  const { width, height, stepY, scale } = SHEET;
  return svg(
    width,
    height,
    <>
      <defs>
        <g id="plane">
          <WaxPlane />
        </g>
        <g id="seed">
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} r={3.4} cy={-15} transform={`rotate(${i * 45})`} fill={DYE.white} />
          ))}
          <circle r={7} fill={DYE.sun} />
        </g>
      </defs>
      <rect width={width} height={height} fill={DYE.laterite} />
      {PLANES.map(({ id, x, y }) => (
        <use key={id} href="#seed" x={x} y={y + stepY / 2} />
      ))}
      {PLANES.map(({ id, x, y }) => (
        <use key={id} href="#plane" transform={`translate(${x} ${y}) scale(${scale})`} />
      ))}
    </>,
  );
}

/** Seeds in the hollows between the fireworks, like stars: one repeat of the sky. */
function night() {
  const seeds = [
    [SKY.x / 2, SKY.y / 4],
    [SKY.x / 2, (SKY.y * 3) / 4],
    [SKY.x * 1.5, SKY.y / 4],
    [SKY.x * 1.5, (SKY.y * 3) / 4],
  ];
  return svg(
    SKY.x * 2,
    SKY.y,
    <>
      {seeds.map(([x, y]) => (
        <circle key={`${x} ${y}`} cx={x} cy={y} r={3.5} fill={DYE.white} />
      ))}
    </>,
  );
}

/** Every image, by file name. */
export function waxImages(): Record<string, string> {
  const images: Record<string, string> = { "hero.svg": hero(), "night.svg": night() };
  for (const name of Object.keys(TILES) as TileName[]) {
    images[`${name}.svg`] = tile(name === "noel" ? CHRISTMAS : MOTIFS[name], TILES[name]);
  }
  BURSTS.forEach((colors, i) => {
    images[`burst-${i}.svg`] = svg(
      200,
      200,
      <g transform="translate(100 100)">
        <Burst colors={colors} />
      </g>,
    );
  });
  for (let letter = 0; letter < 26; letter++) {
    images[`letter-${letter}.svg`] = renderToStaticMarkup(<Medallion letter={letter} />).replace(
      "<svg ",
      '<svg xmlns="http://www.w3.org/2000/svg" ',
    );
  }
  return images;
}

if (process.argv[1]?.endsWith("print-wax.tsx")) {
  mkdirSync("public/wax", { recursive: true });
  for (const [name, content] of Object.entries(waxImages())) writeFileSync(`public/wax/${name}`, content);
}
