"use client";

import dynamic from "next/dynamic";

const WorldScene = dynamic(
  () =>
    import("@/components/world/WorldScene").then((m) => m.WorldScene),
  {
    ssr: false,
    loading: () => (
      <div
        className="fixed inset-0 z-0 bg-[#c9b8a4]"
        aria-hidden
      />
    ),
  }
);

export function PortfolioCanvas() {
  return <WorldScene />;
}
