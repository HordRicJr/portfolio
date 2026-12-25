"use client";

import { useRef, useState, type AnimationEvent, type PointerEvent } from "react";
import { PLANES, SHEET } from "@/components/cloth/heroPlanes";
import { PLANE_PATH, WaxPlane } from "@/components/cloth/wax";

/** The ones that take off when the page opens: one clear of the text on each layout. */
const FIRST = { "7-4": "is-first is-first--wide", "7-2": "is-first is-first--narrow" };

type Flying = Record<string, string>;

/**
 * Laterite wax printed with planes, as one image. A plane that is touched takes off
 * and its print stays: only the planes in the air exist as elements of the page.
 */
export function HeroCloth() {
  const sheet = useRef<HTMLDivElement>(null);
  const under = useRef<string | undefined>(undefined);
  const [flying, setFlying] = useState<Flying>(FIRST);

  const takeOff = (event: PointerEvent) => {
    const box = sheet.current!.getBoundingClientRect();
    const x = ((event.clientX - box.left) / box.width) * SHEET.width;
    const y = ((event.clientY - box.top) / box.height) * SHEET.height;
    const id = PLANES.find((plane) => Math.hypot(plane.x - x, plane.y - y) < 50 * SHEET.scale)?.id;
    if (id && id !== under.current) setFlying((now) => (now[id] ? now : { ...now, [id]: "" }));
    under.current = id;
  };

  const land = (id: string) => (event: AnimationEvent) => {
    if (event.animationName !== "take-off") return;
    setFlying((now) => Object.fromEntries(Object.entries(now).filter(([key]) => key !== id)));
  };

  return (
    <div className="hero__cloth" aria-hidden onPointerMove={takeOff} onPointerDown={takeOff}>
      <div className="hero__sheet" ref={sheet}>
        {PLANES.filter(({ id }) => id in flying).map(({ id, x, y }) => (
          <span
            key={id}
            className={`hero__flight ${flying[id]}`}
            style={{ left: `${(x / SHEET.width) * 100}%`, top: `${(y / SHEET.height) * 100}%` }}
            onAnimationEnd={land(id)}
          >
            <svg className="hero__print" viewBox="-50 -50 100 100" focusable="false">
              <path d={PLANE_PATH} />
              <path d={PLANE_PATH} />
            </svg>
            <span className="hero__plane">
              <svg viewBox="-50 -50 100 1200" focusable="false">
                <path className="hero__trail" d="M-19 26V1100M19 26V1100" />
                <WaxPlane />
              </svg>
            </span>
          </span>
        ))}
      </div>
    </div>
  );
}
