"use client";

import type { AnimationEvent, PointerEvent } from "react";
import { DYE, PLANE_PATH, WaxPlane } from "@/components/cloth/motifs";

const WIDTH = 1600;
const HEIGHT = 1000;
const STEP_X = 150;
const STEP_Y = 200;

const PLANES = Array.from({ length: Math.ceil(WIDTH / STEP_X) + 1 }, (_, col) =>
  Array.from({ length: Math.ceil(HEIGHT / STEP_Y) + 1 }, (_, row) => ({
    id: `${col}-${row}`,
    x: col * STEP_X + 50,
    y: row * STEP_Y + (col % 2 ? STEP_Y / 2 : 0),
  }))
)
  .flat()
  // Lower planes are painted last, so a departing one passes over the others.
  .sort((a, b) => a.y - b.y);

/** The one that takes off when the page opens. */
const FIRST = "7-4";

const takeOff = (event: PointerEvent<SVGGElement>) => event.currentTarget.classList.add("is-flying");
const land = (event: AnimationEvent<SVGGElement>) =>
  event.currentTarget.classList.remove("is-flying", "is-first");

/** Laterite wax printed with planes. A plane that is touched takes off, and its print stays. */
export function HeroCloth() {
  return (
    <svg
      className="hero__cloth"
      viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      preserveAspectRatio="xMaxYMid slice"
      aria-hidden
      focusable="false"
    >
      <defs>
        <g id="hero-plane">
          <WaxPlane />
        </g>
        <path id="hero-print" d={PLANE_PATH} />
        <g id="hero-seed">
          {Array.from({ length: 8 }, (_, i) => (
            <circle key={i} r={3.4} cy={-15} transform={`rotate(${i * 45})`} fill={DYE.white} />
          ))}
          <circle r={7} fill={DYE.sun} />
        </g>
      </defs>
      <rect width={WIDTH} height={HEIGHT} fill={DYE.laterite} />
      {PLANES.map(({ id, x, y }) => (
        <use key={id} href="#hero-seed" x={x} y={y + STEP_Y / 2} />
      ))}
      {PLANES.map(({ id, x, y }) => (
        <g key={id} transform={`translate(${x} ${y}) scale(1.18)`}>
          <use href="#hero-print" className="hero__print" />
          <g
            className={id === FIRST ? "hero__plane is-first" : "hero__plane"}
            onPointerEnter={takeOff}
            onAnimationEnd={land}
          >
            <path className="hero__trail" d="M-19 26V1100M19 26V1100" />
            <use href="#hero-plane" />
          </g>
        </g>
      ))}
    </svg>
  );
}
