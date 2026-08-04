"use client";

import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { useClimb } from "@/components/stair/InvertedLenisProvider";

export type AmbitionPillar = "africa" | "aviation" | "ai" | "impact";

type VisitedMap = Record<AmbitionPillar, boolean>;

type Ctx = {
  pillar: AmbitionPillar | null;
  prevPillar: AmbitionPillar | null;
  flashKey: number;
  visited: VisitedMap;
  visitedCount: number;
  missionComplete: boolean;
  hudVisible: boolean;
  activeSection: string;
};

const EMPTY_VISITED: VisitedMap = {
  africa: false,
  aviation: false,
  ai: false,
  impact: false,
};

const AmbitionPillarContext = createContext<Ctx>({
  pillar: null,
  prevPillar: null,
  flashKey: 0,
  visited: EMPTY_VISITED,
  visitedCount: 0,
  missionComplete: false,
  hudVisible: false,
  activeSection: "takeoff",
});

const SECTION_IDS = [
  "takeoff",
  "skills",
  "leadership",
  "africa",
  "aviation",
  "art",
  "projects",
  "events",
  "moments",
  "certifications",
  "cv",
  "booking",
  "contact",
] as const;

const SECTION_TO_PILLAR: Partial<Record<string, AmbitionPillar>> = {
  leadership: "impact",
  africa: "africa",
  aviation: "aviation",
  projects: "ai",
};

export function useActivePillar() {
  return useContext(AmbitionPillarContext);
}

export const useAmbitionPillar = useActivePillar;

function countVisited(v: VisitedMap) {
  return (["africa", "aviation", "ai", "impact"] as AmbitionPillar[]).filter(
    (k) => v[k]
  ).length;
}

export function AmbitionPillarProvider({ children }: { children: ReactNode }) {
  const { climb } = useClimb();
  const [pillar, setPillar] = useState<AmbitionPillar | null>(null);
  const [prevPillar, setPrevPillar] = useState<AmbitionPillar | null>(null);
  const [flashKey, setFlashKey] = useState(0);
  const [visited, setVisited] = useState<VisitedMap>(() => ({
    ...EMPTY_VISITED,
  }));
  const lastPillarRef = useRef<AmbitionPillar | null>(null);

  const activeIndex = Math.min(
    SECTION_IDS.length - 1,
    Math.max(0, Math.round(climb * (SECTION_IDS.length - 1)))
  );
  const activeSection = SECTION_IDS[activeIndex] ?? "takeoff";
  const hudVisible = activeSection !== "takeoff" && climb >= 0.06;

  useEffect(() => {
    const nextPillar = SECTION_TO_PILLAR[activeSection] ?? null;
    const prev = lastPillarRef.current;
    if (nextPillar === prev) return;

    setPrevPillar(prev);
    lastPillarRef.current = nextPillar;
    setPillar(nextPillar);
    if (!nextPillar) return;

    setFlashKey((k) => k + 1);
    setVisited((v) => {
      if (v[nextPillar]) return v;
      return { ...v, [nextPillar]: true };
    });
  }, [activeSection]);

  const visitedCount = countVisited(visited);
  const missionComplete = visitedCount >= 4;

  const value = useMemo(
    () => ({
      pillar,
      prevPillar,
      flashKey,
      visited,
      visitedCount,
      missionComplete,
      hudVisible,
      activeSection,
    }),
    [
      pillar,
      prevPillar,
      flashKey,
      visited,
      visitedCount,
      missionComplete,
      hudVisible,
      activeSection,
    ]
  );

  return (
    <AmbitionPillarContext.Provider value={value}>
      {children}
    </AmbitionPillarContext.Provider>
  );
}
