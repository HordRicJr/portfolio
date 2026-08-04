"use client";

import { useEffect, useState } from "react";
import type { Dictionary } from "@/lib/i18n";
import { cn } from "@/lib/utils";
import { useLenis } from "@/components/stair/InvertedLenisProvider";

type BeaconDef = {
  id: string;
  sectionIds: string[];
  label: string;
};

type Props = {
  dict: Dictionary;
};

function Lights({ on }: { on: boolean }) {
  if (!on) {
    return (
      <span className="flex h-3 w-5 items-center justify-center gap-0.5 rounded-full border border-[var(--line)]">
        <span className="block h-1 w-1 rounded-full bg-[var(--line)]" />
        <span className="block h-1 w-1 rounded-full bg-[var(--line)]" />
      </span>
    );
  }

  return (
    <span className="flex h-3 w-5 items-center justify-center gap-0.5 rounded-full border border-[var(--card-border)] bg-[var(--header-bg)]">
      <span className="mission-beacon-red block h-1.5 w-1.5 rounded-full" />
      <span className="mission-beacon-green block h-1.5 w-1.5 rounded-full" />
    </span>
  );
}

/**
 * Mission beacons: red/green lights ONLY while the matching section is current.
 */
export function MissionBeacons({ dict }: Props) {
  const { lenis } = useLenis();
  const beacons: BeaconDef[] = [
    {
      id: "africa",
      sectionIds: ["africa"],
      label: dict.hero.pillars.africa,
    },
    {
      id: "aviation",
      sectionIds: ["aviation"],
      label: dict.hero.pillars.aviation,
    },
    {
      id: "community",
      sectionIds: ["leadership", "projects"],
      label: dict.hero.pillars.community,
    },
  ];

  const [activeId, setActiveId] = useState<string | null>(null);

  useEffect(() => {
    const pairs = beacons.flatMap((b) =>
      b.sectionIds.map((sid) => ({ beaconId: b.id, sid }))
    );

    const els = pairs
      .map((p) => ({ ...p, el: document.getElementById(p.sid) }))
      .filter((p): p is typeof p & { el: HTMLElement } => Boolean(p.el));

    if (!els.length) return;

    const resolve = () => {
      const mid = window.innerHeight * 0.42;
      let best: { beaconId: string; dist: number } | null = null;

      for (const item of els) {
        const rect = item.el.getBoundingClientRect();
        // Section must actually occupy the focus band
        if (rect.bottom < mid - 40 || rect.top > mid + 40) continue;
        const center = (rect.top + rect.bottom) / 2;
        const dist = Math.abs(center - mid);
        if (!best || dist < best.dist) {
          best = { beaconId: item.beaconId, dist };
        }
      }

      setActiveId(best?.beaconId ?? null);
    };

    resolve();
    window.addEventListener("scroll", resolve, { passive: true });
    window.addEventListener("resize", resolve);
    const unsub = lenis?.on("scroll", resolve);
    const id = window.setInterval(resolve, 250);

    return () => {
      window.removeEventListener("scroll", resolve);
      window.removeEventListener("resize", resolve);
      unsub?.();
      window.clearInterval(id);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [
    lenis,
    dict.hero.pillars.africa,
    dict.hero.pillars.aviation,
    dict.hero.pillars.community,
  ]);

  return (
    <>
      <div
        className="pointer-events-none fixed left-[4.75rem] top-1/2 z-40 hidden w-[7.5rem] -translate-y-1/2 flex-col gap-5 sm:flex md:left-[5.5rem]"
        aria-hidden
      >
        {beacons.map((b) => {
          const on = activeId === b.id;
          return (
            <div key={b.id} className="flex items-center gap-2.5">
              <Lights on={on} />
              <span
                className={cn(
                  "max-w-[7.5rem] font-display text-[10px] font-semibold uppercase leading-tight tracking-[0.12em] transition-colors duration-300",
                  on ? "text-[var(--ink)]" : "text-[var(--muted)]/50"
                )}
              >
                {b.label}
              </span>
            </div>
          );
        })}
      </div>

      <div
        className="pointer-events-none fixed bottom-14 right-3 z-40 flex flex-col items-end gap-1.5 sm:hidden"
        aria-hidden
      >
        {beacons.map((b) => {
          const on = activeId === b.id;
          return (
            <div
              key={b.id}
              className="flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-[var(--header-bg)] px-2 py-1"
            >
              <Lights on={on} />
              <span
                className={cn(
                  "text-[9px] font-semibold uppercase tracking-[0.1em]",
                  on ? "text-[var(--ink)]" : "text-[var(--muted)]"
                )}
              >
                {b.label}
              </span>
            </div>
          );
        })}
      </div>
    </>
  );
}
