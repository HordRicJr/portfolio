"use client";

import { motion } from "framer-motion";
import type { ReactNode } from "react";
import { useScrollWorld } from "@/components/world/ScrollWorldProvider";
import { sectionProgress, STAIR, type StairSectionId } from "@/lib/world/stairs";
import { cn } from "@/lib/utils";

type Props = {
  index: number;
  id: StairSectionId;
  children: ReactNode;
  className?: string;
};

/**
 * Cinematic HUD overlay: no cards, no frames.
 * Soft text shadow only for readability over the 3D world.
 */
export function DeckOverlay({ index, id, children, className }: Props) {
  const { progress } = useScrollWorld();
  const visibility = sectionProgress(progress, index);
  const active =
    Math.round(progress * (STAIR.count - 1)) === index || visibility > 0.35;

  return (
    <section
      id={id}
      aria-hidden={visibility < 0.05}
      className={cn(
        "pointer-events-none fixed inset-0 z-20 flex items-end justify-start px-5 pb-28 pt-24 md:items-center md:justify-center md:px-10 md:pb-24",
        className
      )}
      style={{
        opacity: visibility,
        visibility: visibility < 0.04 ? "hidden" : "visible",
      }}
    >
      <motion.div
        className={cn(
          "deck-copy pointer-events-auto w-full max-w-2xl max-h-[70svh] overflow-y-auto",
          active ? "pointer-events-auto" : "pointer-events-none"
        )}
        animate={{
          y: (1 - visibility) * 36,
          opacity: visibility,
        }}
        transition={{ type: "tween", ease: "easeOut", duration: 0.4 }}
      >
        {children}
      </motion.div>
    </section>
  );
}
