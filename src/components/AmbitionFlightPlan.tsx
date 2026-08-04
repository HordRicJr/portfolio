"use client";

import { useEffect, useState } from "react";
import { Plane } from "lucide-react";
import {
  useActivePillar,
  type AmbitionPillar,
} from "@/components/AmbitionPillarProvider";
import type { Dictionary } from "@/lib/i18n";

const PILLARS: AmbitionPillar[] = ["africa", "aviation", "ai", "impact"];
const COMPASS_DEG: Record<AmbitionPillar, number> = {
  africa: -45,
  aviation: 0,
  ai: 45,
  impact: 90,
};

type Props = {
  dict: Dictionary;
};

export function AmbitionFlightPlan({ dict }: Props) {
  const labels = dict.hero.flightPlan;
  const {
    pillar: activePillar,
    prevPillar,
    visited,
    visitedCount,
    missionComplete,
    hudVisible,
  } = useActivePillar();
  const [flash, setFlash] = useState(false);
  const [wake, setWake] = useState(false);
  const [radar, setRadar] = useState(false);

  useEffect(() => {
    if (!hudVisible || !activePillar || activePillar === prevPillar) return;
    setFlash(true);
    setWake(true);
    setRadar(true);
    const a = window.setTimeout(() => setFlash(false), 520);
    const b = window.setTimeout(() => setWake(false), 900);
    const c = window.setTimeout(() => setRadar(false), 1100);
    return () => {
      window.clearTimeout(a);
      window.clearTimeout(b);
      window.clearTimeout(c);
    };
  }, [activePillar, prevPillar, hudVisible]);

  // Hard gate: nothing on the first page
  if (!hudVisible) return null;

  const labelOf = (p: AmbitionPillar) => {
    if (p === "africa") return labels.africa;
    if (p === "aviation") return labels.aviation;
    if (p === "ai") return labels.ai;
    return labels.impact;
  };

  return (
    <div className="ambition-flight-root hidden md:contents">
      <div className={`ambition-wake${wake ? " is-on" : ""}`} aria-hidden />
      {radar ? (
        <div className="ambition-radar" aria-hidden>
          <span />
          <span />
          <span />
        </div>
      ) : null}

      <div
        className={`ambition-trail is-shown${activePillar ? " is-lit" : ""}${missionComplete ? " is-clear" : ""}`}
        aria-hidden
      >
        <span className="ambition-trail__line" />
        {PILLARS.map((p) => (
          <span
            key={p}
            className={`ambition-trail__node ambition-trail__node--${p}${visited[p] ? " is-done" : ""}${activePillar === p ? " is-active" : ""}`}
          />
        ))}
      </div>

      <aside
        className={`ambition-flight-plan is-shown${activePillar ? " is-lit" : ""}${missionComplete ? " is-mission-clear" : ""}`}
        aria-label={labels.title}
      >
        <div className="ambition-flight-plan__head">
          <Plane className="size-3.5 shrink-0 text-[var(--accent)]" aria-hidden />
          <span>{labels.title}</span>
          <span className="ambition-mission-count" aria-live="polite">
            {visitedCount}/4
          </span>
        </div>

        <p className="ambition-flight-plan__mission">
          {missionComplete ? labels.missionComplete : labels.mission}
        </p>

        <div className="ambition-compass" aria-hidden>
          <span className="ambition-compass__ring" />
          <span
            className="ambition-compass__needle"
            style={{
              transform: `rotate(${activePillar ? COMPASS_DEG[activePillar] : -90}deg)`,
            }}
          />
          <span className="ambition-compass__hub" />
        </div>

        <ol className="ambition-flight-plan__list">
          {PILLARS.map((pillarItem, i) => {
            const active = activePillar === pillarItem;
            const done = visited[pillarItem];
            return (
              <li
                key={pillarItem}
                className={`ambition-flight-plan__item${active ? " is-active" : ""}${done ? " is-visited" : ""}`}
              >
                <span className="ambition-flight-plan__dot" aria-hidden>
                  {done ? "✓" : i + 1}
                </span>
                <span className="ambition-flight-plan__label">
                  {labelOf(pillarItem)}
                </span>
                {active ? (
                  <span className="ambition-flight-plan__live">
                    {labels.active}
                  </span>
                ) : null}
              </li>
            );
          })}
        </ol>

        {flash && activePillar ? (
          <div className="ambition-strobe" aria-hidden>
            {labelOf(activePillar)}
          </div>
        ) : null}

        {missionComplete ? (
          <div className="ambition-mission-clear" role="status">
            {labels.missionComplete}
          </div>
        ) : null}
      </aside>
    </div>
  );
}
