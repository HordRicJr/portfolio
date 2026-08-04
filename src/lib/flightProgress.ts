/**
 * Climb-only inverted stair journey.
 * Takeoff at document bottom (scroll max) → summit at top (scroll 0).
 * Molette down = climb up. Altitude only rises.
 */
export function clamp01(n: number) {
  return Math.min(1, Math.max(0, n));
}

export function getClimbFromScroll(scrollY = 0, maxScroll = 0) {
  const max = Math.max(maxScroll, 0);
  const y = Math.min(Math.max(scrollY, 0), max || 0);
  const scrollP = max > 0 ? y / max : 0;
  /** 0 at takeoff → 1 at summit */
  const progress = clamp01(1 - scrollP);

  let phase: "takeoff" | "climb" | "summit" = "climb";
  if (progress < 0.07) phase = "takeoff";
  else if (progress > 0.92) phase = "summit";

  return {
    climb: progress,
    progress,
    altitudeNorm: progress,
    phase,
    scrollP,
  };
}

export function getFlightFromScroll(scrollY = 0, maxScroll = 0) {
  const r = getClimbFromScroll(scrollY, maxScroll);
  return {
    progress: r.progress,
    altitudeNorm: r.altitudeNorm,
    phase: r.phase,
    scrollP: r.scrollP,
  };
}

export type FlightPhase = ReturnType<typeof getFlightFromScroll>["phase"];
