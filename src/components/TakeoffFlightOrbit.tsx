"use client";

import { useEffect, useRef, useState } from "react";
import { Plane } from "lucide-react";

/**
 * Rectangular flight frame with a light zigzag on each edge (viewBox 0–100).
 * Content stays inside — amplitude stays small near the border.
 */
const ZIG_RECT_PATH = [
  // Top edge (left → right), slight zig
  "M 3 5",
  "L 11 3 L 19 5 L 27 3 L 35 5 L 43 3 L 51 5 L 59 3 L 67 5 L 75 3 L 83 5 L 91 3 L 97 5",
  // Right edge (top → bottom)
  "L 97 13 L 95 21 L 97 29 L 95 37 L 97 45 L 95 53 L 97 61 L 95 69 L 97 77 L 95 85 L 97 95",
  // Bottom edge (right → left)
  "L 89 97 L 81 95 L 73 97 L 65 95 L 57 97 L 49 95 L 41 97 L 33 95 L 25 97 L 17 95 L 9 97 L 3 95",
  // Left edge (bottom → top)
  "L 3 87 L 5 79 L 3 71 L 5 63 L 3 55 L 5 47 L 3 39 L 5 31 L 3 23 L 5 15 L 3 5 Z",
].join(" ");

/**
 * Soft zigzag rectangle around takeoff.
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
    const duration = 42000;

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
          d={ZIG_RECT_PATH}
          stroke={stroke}
          strokeOpacity="0.22"
          strokeWidth="4"
          strokeLinejoin="round"
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="takeoff-orbit__glow"
        />
        <path
          ref={pathRef}
          d={ZIG_RECT_PATH}
          stroke={stroke}
          strokeOpacity="1"
          strokeWidth="1.75"
          strokeLinejoin="round"
          strokeLinecap="round"
          strokeDasharray="7 5"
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
