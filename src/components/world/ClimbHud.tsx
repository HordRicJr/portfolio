"use client";

import { Plane } from "lucide-react";
import { useScrollWorld } from "@/components/world/ScrollWorldProvider";
import { STAIR, SECTION_IDS } from "@/lib/world/stairs";
import type { Dictionary } from "@/lib/i18n";

export function ClimbHud({ dict }: { dict: Dictionary }) {
  const { progress, scrollToSection } = useScrollWorld();
  const altitude = Math.round(progress * 10000);
  const index = Math.min(
    STAIR.count - 1,
    Math.max(0, Math.round(progress * (STAIR.count - 1)))
  );

  return (
    <div className="pointer-events-none fixed bottom-5 left-1/2 z-40 flex -translate-x-1/2 flex-col items-center gap-3 md:bottom-8">
      <div className="mask-frame pointer-events-auto flex items-center gap-3 rounded-full px-4 py-2 text-[10px] uppercase tracking-[0.18em] text-[var(--muted)]">
        <Plane className="h-3.5 w-3.5 text-[var(--accent)]" strokeWidth={1.75} />
        <span>{dict.hero.altitude}</span>
        <span className="font-display text-sm normal-case tracking-normal text-[var(--ink)]">
          {altitude.toLocaleString()} ft
        </span>
      </div>
      <div className="pointer-events-auto flex gap-1.5">
        {SECTION_IDS.map((id, i) => (
          <button
            key={id}
            type="button"
            aria-label={id}
            onClick={() => scrollToSection(i)}
            className={`h-1.5 w-6 rounded-full transition ${
              i === index ? "bg-[var(--accent)]" : "bg-[var(--ink)]/20"
            }`}
          />
        ))}
      </div>
    </div>
  );
}
