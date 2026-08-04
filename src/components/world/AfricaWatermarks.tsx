"use client";

import { AfricaSilhouette } from "@/components/AfricaSilhouette";

/** Discreet Africa silhouettes around the viewport. */
export function AfricaWatermarks() {
  return (
    <div className="pointer-events-none fixed inset-0 z-[5] overflow-hidden" aria-hidden>
      <AfricaSilhouette className="africa-watermark absolute -left-6 top-[18%] h-28 w-28 md:h-36 md:w-36" />
      <AfricaSilhouette className="africa-watermark absolute right-4 top-[42%] h-16 w-16 rotate-6 md:h-24 md:w-24" />
      <AfricaSilhouette className="africa-watermark absolute bottom-[14%] left-[12%] h-14 w-14 -rotate-3 md:h-20 md:w-20" />
      <AfricaSilhouette className="africa-watermark absolute right-[18%] bottom-[28%] h-12 w-12 opacity-50" />
    </div>
  );
}
