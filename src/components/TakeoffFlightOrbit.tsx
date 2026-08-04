"use client";

import { useEffect, useRef, useState } from "react";
import { Plane } from "lucide-react";

/**
 * Soft V-serrated rectangle (viewBox 0–100).
 * Small chevrons along each edge — still reads as a rectangle.
 */
const V_RECT_PATH = (() => {
  const inset = 1.8;
  const amp = 0.85;
  const L = inset;
  const R = 100 - inset;
  const T = inset;
  const B = 100 - inset;

  // Helper: row of Vs along an axis
  const topVs = () => {
    const pts: string[] = [];
    for (let x = L + 4; x <= R - 4; x += 5.5) {
      pts.push(`L ${x} ${T} L ${Math.min(x + 2.75, R)} ${T + amp}`);
    }
    return pts.join(" ");
  };
  const rightVs = () => {
    const pts: string[] = [];
    for (let y = T + 4; y <= B - 4; y += 5.5) {
      pts.push(`L ${R + amp} ${y} L ${R} ${Math.min(y + 2.75, B)}`);
    }
    return pts.join(" ");
  };
  const bottomVs = () => {
    const pts: string[] = [];
    for (let x = R - 4; x >= L + 4; x -= 5.5) {
      pts.push(`L ${x} ${B} L ${Math.max(x - 2.75, L)} ${B - amp}`);
    }
    return pts.join(" ");
  };
  const leftVs = () => {
    const pts: string[] = [];
    for (let y = B - 4; y >= T + 4; y -= 5.5) {
      pts.push(`L ${L - amp} ${y} L ${L} ${Math.max(y - 2.75, T)}`);
    }
    return pts.join(" ");
  };

  return [
    `M ${L} ${T + amp}`,
    topVs(),
    `L ${R} ${T + amp}`,
    rightVs(),
    `L ${R} ${B - amp}`,
    bottomVs(),
    `L ${L} ${B - amp}`,
    leftVs(),
    `L ${L} ${T + amp} Z`,
  ].join(" ");
})();

/**
 * Soft V-edge rectangle around takeoff.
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
      className="takeoff-orbit pointer-events-none absolute inset-0 z-30 max-md:-inset-2 sm:inset-0"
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
          d={V_RECT_PATH}
          stroke={stroke}
          strokeOpacity="0.2"
          strokeWidth="3.25"
          strokeLinejoin="miter"
          strokeMiterlimit={3}
          strokeLinecap="round"
          vectorEffect="non-scaling-stroke"
          className="takeoff-orbit__glow"
        />
        <path
          ref={pathRef}
          d={V_RECT_PATH}
          stroke={stroke}
          strokeOpacity="1"
          strokeWidth="1.55"
          strokeLinejoin="miter"
          strokeMiterlimit={3}
          strokeLinecap="round"
          strokeDasharray="5 4"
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
