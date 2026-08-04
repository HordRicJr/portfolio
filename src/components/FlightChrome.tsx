"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import Image from "next/image";
import { Plane } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";
import { useTheme } from "@/components/ThemeProvider";
import { MissionBeacons } from "@/components/MissionBeacons";
import { useActivePillar } from "@/components/AmbitionPillarProvider";
import { useClimb } from "@/components/stair/InvertedLenisProvider";

type Props = {
  dict: Dictionary;
  sectionCount?: number;
};

const VB_W = 48;
const VB_H = 100;

/** Climb-only path: Africa DEP (bottom) → levels → Africa MAX (top). */
const CLIMB_PATH =
  "M 22 94 C 10 80, 38 70, 16 56 C 2 44, 42 34, 20 22 C 8 14, 34 8, 24 5";

const LEVELS = [
  { key: "impact" as const, at: 0.22 },
  { key: "africa" as const, at: 0.4 },
  { key: "aviation" as const, at: 0.58 },
  { key: "ai" as const, at: 0.76 },
];

function pathPointPercent(
  path: SVGPathElement | null,
  t: number
): { left: string; top: string } | null {
  if (!path) return null;
  const len = path.getTotalLength();
  if (!len) return null;
  const p = path.getPointAtLength(Math.min(len, Math.max(0, t * len)));
  return {
    left: `${(p.x / VB_W) * 100}%`,
    top: `${(p.y / VB_H) * 100}%`,
  };
}

/** Cabin + left climb altimeter (montée only). */
export function FlightChrome({ dict, sectionCount = 11 }: Props) {
  const { theme } = useTheme();
  const { climb, phase } = useClimb();
  const { pillar, visited } = useActivePillar();
  const isLight = theme === "light";
  const wrapRef = useRef<HTMLDivElement>(null);
  const svgRef = useRef<SVGSVGElement>(null);
  const pathRef = useRef<SVGPathElement>(null);
  const [plane, setPlane] = useState({ x: 22, y: 94, angle: -90 });
  const [anchors, setAnchors] = useState({
    takeoff: { left: "46%", top: "94%" },
    summit: { left: "50%", top: "5%" },
    levels: LEVELS.map((l) => ({
      key: l.key,
      left: "40%",
      top: `${(1 - l.at) * 100}%`,
    })),
  });

  const altitude = Math.round(climb * 10000);
  const stairIndex = Math.min(
    sectionCount - 1,
    Math.floor(climb * Math.max(1, sectionCount))
  );

  useLayoutEffect(() => {
    const path = pathRef.current;
    const svg = svgRef.current;
    const wrap = wrapRef.current;
    if (!path || !svg || !wrap) return;

    const update = () => {
      const len = path.getTotalLength();
      if (!len) return;

      const d = Math.min(len, Math.max(0, climb * len));
      const p0 = path.getPointAtLength(d);
      const p1 = path.getPointAtLength(Math.min(len, d + 1.5));

      const svgBox = svg.getBoundingClientRect();
      const wrapBox = wrap.getBoundingClientRect();
      if (svgBox.width < 1 || svgBox.height < 1) return;

      const toLocal = (pt: { x: number; y: number }) => ({
        x: (pt.x / VB_W) * svgBox.width + (svgBox.left - wrapBox.left),
        y: (pt.y / VB_H) * svgBox.height + (svgBox.top - wrapBox.top),
      });

      const a = toLocal(p0);
      const b = toLocal(p1);
      const tangent = (Math.atan2(b.y - a.y, b.x - a.x) * 180) / Math.PI;
      const zigzagBank = (stairIndex % 2 === 0 ? -1 : 1) * 10;

      setPlane({
        x: a.x,
        y: a.y,
        angle: tangent + zigzagBank,
      });

      const takeoff = pathPointPercent(path, 0);
      const summit = pathPointPercent(path, 1);
      if (takeoff && summit) {
        setAnchors({
          takeoff,
          summit,
          levels: LEVELS.map((l) => {
            const pt = pathPointPercent(path, l.at);
            return {
              key: l.key,
              left: pt?.left ?? "40%",
              top: pt?.top ?? "50%",
            };
          }),
        });
      }
    };

    update();
    window.addEventListener("resize", update);
    return () => window.removeEventListener("resize", update);
  }, [climb, stairIndex]);

  return (
    <>
      <div className="pointer-events-none fixed inset-0 -z-20" aria-hidden>
        <div className="absolute inset-0" style={{ background: "var(--bg)" }} />
        <Image
          src="/images/bg-africa.jpg"
          alt=""
          fill
          priority
          className={`object-cover ${isLight ? "opacity-[0.1]" : "opacity-[0.12]"}`}
          sizes="100vw"
        />
        <div
          className="absolute inset-0"
          style={{
            background: isLight
              ? "linear-gradient(180deg, rgba(250,247,242,0.78) 0%, rgba(250,247,242,0.88) 45%, rgba(250,247,242,0.94) 100%)"
              : "linear-gradient(180deg, rgba(28,24,20,0.72) 0%, rgba(28,24,20,0.84) 50%, rgba(28,24,20,0.92) 100%)",
          }}
        />
        <div className="cabin-vignette absolute inset-0" />
      </div>

      <div
        ref={wrapRef}
        className="africa-altimeter pointer-events-none fixed bottom-4 left-1 top-24 z-40 hidden w-[6rem] overflow-visible sm:block md:left-3 md:w-28"
        aria-hidden
      >
        <svg
          ref={svgRef}
          viewBox={`0 0 ${VB_W} ${VB_H}`}
          className="h-full w-full overflow-visible"
          preserveAspectRatio="none"
        >
          <path
            d={CLIMB_PATH}
            fill="none"
            stroke="var(--line)"
            strokeWidth="1.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
          />
          <path
            ref={pathRef}
            d={CLIMB_PATH}
            fill="none"
            stroke="var(--accent)"
            strokeWidth="2.2"
            strokeLinecap="round"
            vectorEffect="non-scaling-stroke"
            pathLength={100}
            strokeDasharray={`${climb * 100} 100`}
          />
        </svg>

        <div
          className={`africa-level africa-level--ground${phase === "takeoff" ? " is-active" : ""}`}
          style={anchors.takeoff}
        >
          <img
            src="/images/africa-silhouette.svg"
            alt=""
            className="africa-level__img"
            style={{ filter: "var(--africa-tint)" }}
          />
          <span className="africa-level__tag">DEP</span>
        </div>

        {anchors.levels.map((lvl) => {
          const active = pillar === lvl.key;
          const done = visited[lvl.key];
          return (
            <div
              key={lvl.key}
              className={`africa-level africa-level--way${active ? " is-active" : ""}${done ? " is-done" : ""}`}
              style={{ left: lvl.left, top: lvl.top }}
            >
              <img
                src="/images/africa-silhouette.svg"
                alt=""
                className="africa-level__img"
                style={{ filter: "var(--africa-tint)" }}
              />
              <span className="africa-level__tag">
                {dict.hero.altitudeMarks[lvl.key]}
              </span>
              <span className="africa-level__dot africa-level__dot--red" />
              <span className="africa-level__dot africa-level__dot--green" />
            </div>
          );
        })}

        <div
          className={`africa-level africa-level--peak${phase === "summit" ? " is-active" : ""}`}
          style={anchors.summit}
        >
          <img
            src="/images/africa-silhouette.svg"
            alt=""
            className="africa-level__img"
            style={{ filter: "var(--africa-tint)" }}
          />
          <span className="africa-level__tag">MAX</span>
        </div>

        <div
          className="absolute z-20 flex flex-col items-center"
          style={{
            left: plane.x,
            top: plane.y,
            transform: "translate(-50%, -50%)",
          }}
        >
          <div
            className="relative"
            style={{
              transform: `rotate(${plane.angle}deg)`,
              transition: "transform 0.2s ease",
            }}
          >
            <Plane
              className="h-7 w-7 shrink-0 text-[var(--accent)] md:h-8 md:w-8"
              strokeWidth={2.25}
              fill="color-mix(in srgb, var(--accent) 18%, transparent)"
              aria-hidden
            />
            <span className="nav-light nav-light--red absolute left-[1px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full" />
            <span className="nav-light nav-light--green absolute right-[1px] top-1/2 h-[5px] w-[5px] -translate-y-1/2 rounded-full" />
          </div>
          <span className="mt-1 whitespace-nowrap rounded-full bg-[var(--header-bg)] px-1.5 py-0.5 font-display text-[10px] font-semibold tabular-nums text-[var(--ink)] shadow-sm md:text-xs">
            {altitude.toLocaleString()}
            <span className="ml-0.5 text-[9px] font-medium text-[var(--muted)]">
              ft
            </span>
          </span>
        </div>
      </div>

      <div
        className="pointer-events-none fixed bottom-4 right-3 z-40 flex items-center gap-2 rounded-full border border-[var(--card-border)] bg-[var(--header-bg)] px-2.5 py-1.5 shadow-sm sm:hidden"
        aria-hidden
      >
        <Plane className="h-4 w-4 text-[var(--accent)]" strokeWidth={2} />
        <span className="font-display text-xs font-semibold tabular-nums text-[var(--ink)]">
          {altitude.toLocaleString()} ft
        </span>
      </div>

      <MissionBeacons dict={dict} />

      <div
        className={`pointer-events-none fixed inset-x-0 top-0 z-30 transition-all duration-500 ${
          phase === "summit"
            ? "translate-y-0 opacity-100"
            : "-translate-y-full opacity-0"
        }`}
        aria-hidden
      >
        <div className="relative h-20 overflow-hidden bg-gradient-to-b from-[var(--bg-soft)] to-transparent pt-14">
          <p className="text-center text-[11px] font-medium uppercase tracking-[0.35em] text-[var(--accent)]">
            {dict.hero.arrival}
          </p>
        </div>
      </div>
    </>
  );
}
