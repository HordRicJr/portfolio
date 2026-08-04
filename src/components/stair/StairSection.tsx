"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import {
  motion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { cn } from "@/lib/utils";

type Props = {
  id: string;
  stepIndex: number;
  totalSteps?: number;
  children: ReactNode;
  className?: string;
  wide?: boolean;
  allowOverflow?: boolean;
  contentClassName?: string;
  africaPad?: "takeoff" | "waypoint" | "landing" | false;
};

/**
 * One monumental stair tread (climb only).
 * Entire section zigzags left/right; inner content stays centered.
 */
export function StairSection({
  id,
  stepIndex,
  children,
  className,
  wide,
  allowOverflow = false,
  contentClassName,
}: Props) {
  const ref = useRef<HTMLElement>(null);
  const fromLeft = stepIndex % 2 === 0;
  const [isMobile, setIsMobile] = useState(false);
  const [vw, setVw] = useState(12);
  const [vh, setVh] = useState(8);

  useEffect(() => {
    const mq = window.matchMedia("(max-width: 767px)");
    const sync = () => {
      setIsMobile(mq.matches);
      setVw(window.innerWidth / 100);
      setVh(window.innerHeight / 100);
    };
    sync();
    mq.addEventListener("change", sync);
    window.addEventListener("resize", sync);
    return () => {
      mq.removeEventListener("change", sync);
      window.removeEventListener("resize", sync);
    };
  }, []);

  const side = fromLeft ? -1 : 1;
  // Zigzag only while entering/leaving — wide rest band keeps the active page centered
  const enterX = isMobile ? 0 : side * 18 * vw;
  const leaveX = isMobile ? 0 : -side * 16 * vw;
  const enterY = isMobile ? 8 * vh : 10 * vh;
  const leaveY = isMobile ? -6 * vh : -8 * vh;

  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ["start end", "end start"],
  });

  const rawX = useTransform(
    scrollYProgress,
    [0, 0.18, 0.82, 1],
    [enterX, 0, 0, leaveX]
  );
  const rawY = useTransform(
    scrollYProgress,
    [0, 0.18, 0.82, 1],
    [enterY, 0, 0, leaveY]
  );
  const rawOpacity = useTransform(
    scrollYProgress,
    [0, 0.12, 0.88, 1],
    [0, 1, 1, 0]
  );

  // Snappy spring so we don't linger off-center after settling on a tread
  const spring = { stiffness: 160, damping: 32, mass: 0.28, restDelta: 0.001 };
  const x = useSpring(rawX, spring);
  const y = useSpring(rawY, spring);
  const opacity = useSpring(rawOpacity, {
    stiffness: 180,
    damping: 36,
    mass: 0.25,
  });

  return (
    <motion.section
      ref={ref}
      id={id}
      style={{ x, y, opacity, willChange: "transform, opacity" }}
      className={cn(
        "stair-page relative flex w-full shrink-0 flex-col items-center justify-center",
        "min-h-[100svh] px-1 pb-10 pt-20",
        "sm:px-2 sm:pb-14 sm:pt-24",
        "md:pb-20 md:pt-28",
        "lg:pt-32",
        allowOverflow ? "overflow-visible" : "overflow-x-clip",
        className
      )}
    >
      <div
        className={cn(
          "stair-page__inner relative z-10 mx-auto flex w-full flex-col justify-center overflow-visible py-2 sm:py-4",
          wide ? "max-w-6xl" : "max-w-5xl",
          contentClassName
        )}
      >
        {children}
      </div>
    </motion.section>
  );
}

export { StairSection as BridgeSection };
