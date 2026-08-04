"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { getClimbFromScroll } from "@/lib/flightProgress";

type LenisContextValue = {
  lenis: Lenis | null;
  /** Journey 0 (takeoff) → 1 (summit) */
  climb: number;
  altitudeNorm: number;
  phase: ReturnType<typeof getClimbFromScroll>["phase"];
};

const LenisContext = createContext<LenisContextValue>({
  lenis: null,
  climb: 0,
  altitudeNorm: 0,
  phase: "takeoff",
});

export function useLenis() {
  return useContext(LenisContext);
}

export function useBridgeScroll() {
  return useContext(LenisContext);
}

export function useClimb() {
  return useContext(LenisContext);
}

/**
 * Inverted wheel: scroll "down" climbs takeoff → summit.
 * Exposes live climb progress for stairs + flight plan.
 */
export function InvertedLenisProvider({ children }: { children: ReactNode }) {
  const [lenis, setLenis] = useState<Lenis | null>(null);
  const [climb, setClimb] = useState(0);
  const [altitudeNorm, setAltitudeNorm] = useState(0);
  const [phase, setPhase] =
    useState<ReturnType<typeof getClimbFromScroll>["phase"]>("takeoff");

  useEffect(() => {
    const instance = new Lenis({
      duration: 1.05,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: -1,
      touchMultiplier: 1.05,
      autoRaf: true,
      syncTouch: false,
    });
    setLenis(instance);

    let raf = 0;
    const sync = () => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        raf = 0;
        const max =
          document.documentElement.scrollHeight - window.innerHeight;
        const flight = getClimbFromScroll(window.scrollY, max);
        setClimb(flight.progress);
        setAltitudeNorm(flight.altitudeNorm);
        setPhase(flight.phase);
      });
    };

    const jumpToStart = () => {
      const start = document.getElementById("takeoff");
      if (start) {
        instance.scrollTo(start, { immediate: true, offset: 0 });
        sync();
        return;
      }
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        0
      );
      instance.scrollTo(max, { immediate: true });
      sync();
    };

    jumpToStart();
    const t1 = window.setTimeout(jumpToStart, 60);
    const t2 = window.setTimeout(jumpToStart, 300);
    const t3 = window.setTimeout(jumpToStart, 700);
    window.addEventListener("load", jumpToStart);
    window.addEventListener("scroll", sync, { passive: true });
    window.addEventListener("resize", sync);
    const unsub = instance.on("scroll", sync);

    return () => {
      window.clearTimeout(t1);
      window.clearTimeout(t2);
      window.clearTimeout(t3);
      window.removeEventListener("load", jumpToStart);
      window.removeEventListener("scroll", sync);
      window.removeEventListener("resize", sync);
      unsub?.();
      if (raf) window.cancelAnimationFrame(raf);
      instance.destroy();
      setLenis(null);
    };
  }, []);

  const value = useMemo(
    () => ({ lenis, climb, altitudeNorm, phase }),
    [lenis, climb, altitudeNorm, phase]
  );

  return (
    <LenisContext.Provider value={value}>{children}</LenisContext.Provider>
  );
}

export const BridgeScrollProvider = InvertedLenisProvider;
