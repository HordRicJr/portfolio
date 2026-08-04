"use client";

import { useActivePillar, type AmbitionPillar } from "@/hooks/useActivePillar";
import { cn } from "@/lib/utils";

const marks = [
  { top: "8%", left: "2%", size: 72, rotate: -8, opacity: 0.1, kind: "plain" as const },
  { top: "14%", right: "4%", size: 48, rotate: 12, opacity: 0.08, kind: "nodes" as const },
  { top: "22%", left: "10%", size: 40, rotate: 6, opacity: 0.07, kind: "plain" as const },
  { top: "28%", right: "12%", size: 56, rotate: -10, opacity: 0.09, kind: "trail" as const },
  { top: "36%", left: "4%", size: 64, rotate: 4, opacity: 0.09, kind: "nodes" as const },
  { top: "42%", right: "6%", size: 36, rotate: 16, opacity: 0.07, kind: "plain" as const },
  { top: "48%", left: "40%", size: 32, rotate: -14, opacity: 0.06, kind: "trail" as const },
  { top: "54%", right: "22%", size: 44, rotate: 8, opacity: 0.08, kind: "nodes" as const },
  { top: "60%", left: "8%", size: 52, rotate: -6, opacity: 0.08, kind: "plain" as const },
  { top: "66%", right: "8%", size: 40, rotate: 11, opacity: 0.07, kind: "trail" as const },
  { top: "72%", left: "16%", size: 60, rotate: 9, opacity: 0.09, kind: "nodes" as const },
  { top: "78%", right: "16%", size: 34, rotate: -12, opacity: 0.07, kind: "plain" as const },
  { top: "84%", left: "6%", size: 46, rotate: 5, opacity: 0.08, kind: "trail" as const },
  { top: "90%", right: "5%", size: 50, rotate: -4, opacity: 0.08, kind: "plain" as const },
] as const;

function boostOpacity(base: number, pillar: AmbitionPillar | null) {
  if (pillar === "africa") return Math.min(base * 1.85, 0.22);
  if (pillar === "aviation" || pillar === "ai" || pillar === "impact")
    return Math.min(base * 1.25, 0.14);
  return base;
}

/** Africa silhouettes that react to the active ambition pillar. */
export function AfricaWatermarks() {
  const { pillar } = useActivePillar();

  return (
    <div
      className={cn(
        "africa-watermarks pointer-events-none fixed inset-0 z-[1] overflow-hidden transition-[filter] duration-700",
        pillar === "africa" && "africa-watermarks--africa",
        pillar === "aviation" && "africa-watermarks--aviation",
        pillar === "ai" && "africa-watermarks--ai",
        pillar === "impact" && "africa-watermarks--impact"
      )}
      aria-hidden
    >
      {marks.map((m, i) => (
        <div
          key={i}
          className="absolute"
          style={{
            top: m.top,
            left: "left" in m ? m.left : undefined,
            right: "right" in m ? m.right : undefined,
            width: m.size,
            height: m.size,
          }}
        >
          <img
            src="/images/africa-silhouette.svg"
            alt=""
            width={m.size}
            height={m.size}
            className="absolute inset-0 object-contain transition-opacity duration-700"
            style={{
              opacity: boostOpacity(m.opacity, pillar),
              transform: `rotate(${m.rotate}deg)`,
              filter: "var(--africa-tint)",
            }}
          />
          {/* Aviation: short contrail */}
          {pillar === "aviation" && m.kind === "trail" ? (
            <span className="africa-contrail absolute left-1/2 top-[42%] h-px w-[140%] -translate-x-1/2" />
          ) : null}
          {/* AI / impact: network nodes — red & green nav lights */}
          {(pillar === "ai" || pillar === "impact") && m.kind === "nodes" ? (
            <>
              <span className="africa-node africa-node--red absolute left-[28%] top-[30%] h-1.5 w-1.5 rounded-full" />
              <span className="africa-node africa-node--green absolute left-[58%] top-[48%] h-1.5 w-1.5 rounded-full africa-node--delay" />
              <span className="africa-node africa-node--red absolute left-[40%] top-[62%] h-1.5 w-1.5 rounded-full" />
              <span className="africa-node africa-node--green absolute left-[62%] top-[36%] h-1 w-1 rounded-full africa-node--delay" />
            </>
          ) : null}
        </div>
      ))}
    </div>
  );
}
