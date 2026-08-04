"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

/** Soft cinematic veil that lifts on first paint. */
export function WorldIntro() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    const ctx = gsap.context(() => {
      gsap.to(ref.current, {
        opacity: 0,
        duration: 2.4,
        delay: 0.35,
        ease: "power2.inOut",
        onComplete: () => {
          if (ref.current) ref.current.style.pointerEvents = "none";
        },
      });
    });
    return () => ctx.revert();
  }, []);

  return (
    <div
      ref={ref}
      className="pointer-events-none fixed inset-0 z-[60] bg-[#1a1410]"
      aria-hidden
    />
  );
}
