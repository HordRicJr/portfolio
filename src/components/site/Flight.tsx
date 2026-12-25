"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { WaxPlane } from "@/components/cloth/wax";
import { flightPosition } from "@/lib/flight";

export type Stop = { id: string; label: string };

if (typeof window !== "undefined") {
  window.addEventListener("popstate", (event) => {
    // Next.js ignores history entries it did not create, such as the skip link's
    // or an anchor typed in the address bar, and would keep showing the old page.
    if (!event.state && !document.querySelector(".flight")) window.location.reload();
  });
}

/**
 * Drops the "#section" of the address once the reader has moved away from it.
 * With it, coming back from a project would land on the section's first line
 * instead of the place the reader left.
 */
function forgetPassedAnchor() {
  const target = document.getElementById(window.location.hash.slice(1));
  // Entries that Next.js did not create have no state; the listener above handles them.
  if (!target || !window.history.state) return;
  const padding = parseFloat(getComputedStyle(document.documentElement).scrollPaddingTop) || 0;
  if (Math.abs(target.getBoundingClientRect().top - padding) < 24) return;
  // With its own state, Next.js leaves the router alone. With null, it would restore
  // this page and drop the navigation of a visitor who has just clicked a link.
  window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
}

/**
 * The plane gains altitude as the page is read. On wide screens it climbs along
 * the right edge past the section names; on small ones it follows the header.
 */
export function Flight({ label, stops }: { label: string; stops: Stop[] }) {
  const nav = useRef<HTMLElement>(null);
  const route = useRef<HTMLSpanElement>(null);
  const [current, setCurrent] = useState(0);

  useEffect(() => {
    let frame = 0;
    let settled: ReturnType<typeof setTimeout> | undefined;
    let last = window.scrollY;
    let page = { start: 0, max: 1, height: 0, tops: [] as number[] };

    // Reading sizes makes the browser lay out the page: only when they may have changed.
    const measure = () => {
      const { scrollHeight } = document.documentElement;
      page = {
        start: (document.querySelector(".header")?.clientHeight ?? 0) + 24,
        max: Math.max(1, scrollHeight - window.innerHeight),
        height: scrollHeight,
        tops: stops.map(({ id }) => {
          const rect = document.getElementById(id)?.getBoundingClientRect();
          return rect ? rect.top + window.scrollY : 0;
        }),
      };
    };

    const update = () => {
      frame = 0;
      const y = window.scrollY;
      const { start, max, height, tops } = page;
      // The reading line slides from the header to the bottom of the window,
      // so the plane leaves at the very top and arrives at the very end.
      const line = y + start + (y / max) * (window.innerHeight - start);
      const position = flightPosition(tops, line, height);

      route.current?.style.setProperty("--flown", y <= 0 ? "0" : position.progress.toFixed(4));
      if (Math.abs(y - last) > 2) nav.current?.toggleAttribute("data-descending", y < last);
      last = y;
      setCurrent(position.current);
    };
    const schedule = () => {
      frame ||= requestAnimationFrame(update);
    };

    const onScroll = () => {
      schedule();
      clearTimeout(settled);
      settled = setTimeout(forgetPassedAnchor, 150);
    };

    window.addEventListener("scroll", onScroll, { passive: true });
    // Also runs once at the start.
    const observer = new ResizeObserver(() => {
      measure();
      schedule();
    });
    observer.observe(document.body);
    return () => {
      cancelAnimationFrame(frame);
      clearTimeout(settled);
      window.removeEventListener("scroll", onScroll);
      observer.disconnect();
    };
  }, [stops]);

  return (
    <nav className="flight" aria-label={label} ref={nav}>
      <ol>
        {stops.map(({ id, label: name }, i) => (
          <li key={id}>
            <Link href={`#${id}`} aria-current={i === current ? "location" : undefined}>
              {name}
            </Link>
          </li>
        ))}
      </ol>
      <span className="flight__route" aria-hidden ref={route}>
        <span className="flight__trail" />
        <svg className="flight__plane" viewBox="-52 -52 104 104" focusable="false">
          <WaxPlane />
        </svg>
      </span>
    </nav>
  );
}
