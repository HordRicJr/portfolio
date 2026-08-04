"use client";

import { useEffect, useRef, useState } from "react";
import { Plane } from "lucide-react";

/** Simple closed rectangle near the frame edge (viewBox 0–100). */
const RECT_PATH = "M 2.5 2.5 H 97.5 V 97.5 H 2.5 Z";

/**
 * Rectangular flight contour around takeoff.
 * Living frame: dash stroke pulses red → green while the plane orbits.
 */
export function TakeoffFlightOrbit() {
  const pathRef = useRef<SVGPathElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const [plane, setPlane] = useState({ x: 50, y: 2.5, angle: 0, ready: false });
  const [hue, setHue] = useState(0);

  useEffect(() => {
    const path = pathRef.current;
    const svg = svgRef.current;
    if (!path || !svg) return;

    let raf = 0;
    const start = performance.now();
    const duration = 58000;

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

      // 0 → red, 1 → green (nav lights language)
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
          d={RECT_PATH}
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
          d={RECT_PATH}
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
