"use client";

import { useEffect, useRef, useState } from "react";
import { Plane } from "lucide-react";

/**
 * Closed zigzag flight frame (viewBox 0–100).
 * Stays near the edges so takeoff content remains inside.
 */
const ZIGZAG_PATH = [
  // Top: left → right
  "M 4 9",
  "L 12 3.5 L 20 9 L 28 3.5 L 36 9 L 44 3.5 L 52 9 L 60 3.5 L 68 9 L 76 3.5 L 84 9 L 92 3.5 L 96 9",
  // Right: top → bottom
  "L 96.5 18 L 91 26 L 96.5 34 L 91 42 L 96.5 50 L 91 58 L 96.5 66 L 91 74 L 96.5 82 L 91 90 L 96 96",
  // Bottom: right → left
  "L 88 96.5 L 80 91 L 72 96.5 L 64 91 L 56 96.5 L 48 91 L 40 96.5 L 32 91 L 24 96.5 L 16 91 L 8 96.5 L 4 91",
  // Left: bottom → top
  "L 3.5 82 L 9 74 L 3.5 66 L 9 58 L 3.5 50 L 9 42 L 3.5 34 L 9 26 L 3.5 18 L 9 10 Z",
].join(" ");

/**
 * Zigzag flight contour around takeoff.
 * Living frame: dash stroke pulses red → green while the plane orbits.
 */
export function TakeoffFlightOrbit() {
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [plane, setPlane] = useState({ x: 50, y: 4, angle: 0, ready: false });
  const [hue, setHue] = useState(0);

  useEffect(() => {
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!path || !svg) return;

    let raf = 0;
    const start = performance.now();
    const duration = 62000;

    const tick = (now: number) => {
      const len = path.getTotalLength();
      const svgBox = svg.getBoundingClientRect();
      if (!len || svgBox.width < 1 || svgBox.height < 1) {
        raf = requestAnimationFrame(tick);
        return;
      }

      const t = ((now - start) % duration) / duration;
      const d = t * len;
      const p0 = path.getPointAtLength(d);
      const p1 = path.getPointAtLength((d + Math.max(1.5, len * 0.004)) % len);

      const toLocal = (pt: { x: number; y: number }) => ({
        x: (pt.x / 100) * svgBox.width,
        y: (pt.y / 100) * svgBox.height,
      });

      const a = toLocal(p0);
      const b = toLocal(p1);
      const angle = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;

      setHue((Math.sin((now - start) / 900) + 1) / 2);
      setPlane({ x: a.x, y: a.y, angle, ready: true });
      raf = requestAnimationFrame(tick);
    };

    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, []);

  const stroke = `color-mix(in srgb, #e11d2e ${Math.round((1 - hue) * 100)}%, #16a34a)`;

  return (
    <div
      className="takeoff-orbit pointer-events-none absolute inset-0 z-30"
      aria-hidden
    >
      <svg
        ref={svgRef}
        viewBox="0 0 100 100"
        className="h-full w-full"
        fill="none"
        preserveAspectRatio="none"
      >
        <path
          d={ZIGZAG_PATH}
          stroke={stroke}
          strokeOpacity="0.2"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="takeoff-orbit__glow"
        />
        <path
          ref={pathRef}
          d={ZIGZAG_PATH}
          stroke={stroke}
          strokeOpacity="1"
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="6 5"
          vectorEffect="non-scaling-stroke"
          className="takeoff-orbit__dash"
        />
      </svg>

      {plane.ready ? (
        <div
          className="absolute z-10"
          style={{
            left: plane.x,
            top: plane.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div
            className="relative h-7 w-7 sm:h-8 sm:w-8 md:h-9 md:w-9"
            style={{ transform: `rotate(${plane.angle}deg)` }}
          >
            <Plane
              className="h-full w-full text-[var(--accent)]"
              strokeWidth={2.25}
              fill="color-mix(in srgb, var(--accent) 22%, transparent)"
            />
            <span className="nav-light nav-light--red absolute left-[1px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full" />
            <span className="nav-light nav-light--green absolute right-[1px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full" />
          </div>
        </div>
      ) : null}
    </div>
  );
}
