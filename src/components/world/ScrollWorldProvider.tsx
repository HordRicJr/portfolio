"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type MutableRefObject,
  type ReactNode,
} from "react";
import Lenis from "lenis";
import "lenis/dist/lenis.css";
import { STAIR } from "@/lib/world/stairs";

type ScrollWorldValue = {
  /** Throttled React state for HTML overlays (0 bottom → 1 summit) */
  progress: number;
  /** Live ref for R3F camera (no re-render) */
  progressRef: MutableRefObject<number>;
  lenis: Lenis | null;
  scrollToSection: (index: number) => void;
};

const ScrollWorldContext = createContext<ScrollWorldValue | null>(null);

export function useScrollWorld() {
  const ctx = useContext(ScrollWorldContext);
  if (!ctx) {
    throw new Error("useScrollWorld must be used within ScrollWorldProvider");
  }
  return ctx;
}

export function ScrollWorldProvider({ children }: { children: ReactNode }) {
  const [progress, setProgress] = useState(0);
  const progressRef = useRef(0);
  const lenisRef = useRef<Lenis | null>(null);
  const rafUi = useRef(0);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.35,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      wheelMultiplier: 0.9,
      touchMultiplier: 1.05,
      autoRaf: true,
    });
    lenisRef.current = lenis;

    const onScroll = () => {
      const max = Math.max(
        document.documentElement.scrollHeight - window.innerHeight,
        1
      );
      const p = Math.min(1, Math.max(0, window.scrollY / max));
      progressRef.current = p;
      cancelAnimationFrame(rafUi.current);
      rafUi.current = requestAnimationFrame(() => setProgress(p));
    };

    lenis.on("scroll", onScroll);
    onScroll();
    lenis.scrollTo(0, { immediate: true });

    return () => {
      cancelAnimationFrame(rafUi.current);
      lenis.destroy();
      lenisRef.current = null;
    };
  }, []);

  const scrollToSection = useCallback((index: number) => {
    const max = Math.max(
      document.documentElement.scrollHeight - window.innerHeight,
      1
    );
    const clamped = Math.min(Math.max(index, 0), STAIR.count - 1);
    const target = (clamped / (STAIR.count - 1)) * max;
    lenisRef.current?.scrollTo(target, { duration: 1.6 });
  }, []);

  const value = useMemo(
    () => ({
      progress,
      progressRef,
      lenis: lenisRef.current,
      scrollToSection,
    }),
    [progress, scrollToSection]
  );

  return (
    <ScrollWorldContext.Provider value={value}>
      {children}
    </ScrollWorldContext.Provider>
  );
}
