"use client";

import { useEffect, useState } from "react";
import { Camera, MapPin, X } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";

export type MomentItem = {
  id: number;
  titleFr: string;
  titleEn: string;
  captionFr: string | null;
  captionEn: string | null;
  imageUrl: string;
  location: string | null;
  takenAt: string | null;
};

type Props = {
  dict: Dictionary;
  locale: Locale;
  moments: MomentItem[];
  embedded?: boolean;
};

export function MomentsSection({ dict, locale, moments, embedded }: Props) {
  const Wrapper = embedded ? "div" : "section";
  const [openId, setOpenId] = useState<number | null>(null);
  const open = moments.find((m) => m.id === openId) ?? null;
  const title = open
    ? locale === "fr"
      ? open.titleFr
      : open.titleEn
    : "";
  const caption = open
    ? locale === "fr"
      ? open.captionFr
      : open.captionEn
    : "";
  const meta = open
    ? [open.location, open.takenAt].filter(Boolean).join(" · ")
    : "";

  useEffect(() => {
    if (openId == null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setOpenId(null);
    };
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = prev;
      window.removeEventListener("keydown", onKey);
    };
  }, [openId]);

  return (
    <Wrapper
      id={embedded ? undefined : "moments"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.moments.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.moments.title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.moments.subtitle}
      </p>

      {moments.length === 0 ? (
        <div className="mt-10 flex max-w-md flex-col items-start gap-3 border border-dashed border-[var(--line)] px-6 py-10 text-[var(--muted)]">
          <Camera className="h-8 w-8 text-[var(--gold)]" strokeWidth={1.5} />
          <p className="text-sm">{dict.moments.empty}</p>
        </div>
      ) : (
        <ul className="mt-8 grid grid-cols-2 gap-3 sm:grid-cols-3 md:grid-cols-4 md:gap-4">
          {moments.map((m) => {
            const t = locale === "fr" ? m.titleFr : m.titleEn;
            return (
              <li key={m.id}>
                <button
                  type="button"
                  onClick={() => setOpenId(m.id)}
                  className="moment-thumb group relative block w-full overflow-hidden border border-[var(--line)] text-left transition hover:border-[var(--gold)]"
                >
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={m.imageUrl}
                    alt={t}
                    className="aspect-[4/3] h-auto w-full object-cover transition duration-300 group-hover:scale-[1.03]"
                  />
                  <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent px-2.5 pb-2 pt-8">
                    <span className="block truncate font-display text-xs font-semibold text-white sm:text-sm">
                      {t}
                    </span>
                  </span>
                </button>
              </li>
            );
          })}
        </ul>
      )}

      {open ? (
        <div
          className="moment-lightbox fixed inset-0 z-[80] flex items-center justify-center bg-[var(--ink)]/75 p-4 backdrop-blur-[2px] sm:p-8"
          role="dialog"
          aria-modal="true"
          aria-label={title}
          onClick={() => setOpenId(null)}
        >
          <button
            type="button"
            onClick={() => setOpenId(null)}
            className="absolute right-4 top-4 z-10 rounded-full border border-white/20 bg-black/40 p-2 text-white transition hover:bg-black/60 sm:right-6 sm:top-6"
            aria-label="Close"
          >
            <X className="h-5 w-5" strokeWidth={1.75} />
          </button>

          <figure
            className="relative flex max-h-[min(90svh,900px)] w-full max-w-4xl flex-col overflow-hidden border border-white/15 bg-[var(--card)] shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={open.imageUrl}
              alt={title}
              className="max-h-[min(72svh,720px)] w-full object-contain bg-[var(--bg-soft)]"
            />
            <figcaption className="space-y-1.5 px-4 py-3 text-left sm:px-5 sm:py-4">
              <h3 className="font-display text-xl font-semibold text-[var(--ink)] sm:text-2xl">
                {title}
              </h3>
              {caption ? (
                <p className="text-sm leading-relaxed text-[var(--muted)] sm:text-[15px]">
                  {caption}
                </p>
              ) : null}
              {meta ? (
                <p className="inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[var(--gold)]">
                  <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                  {meta}
                </p>
              ) : null}
            </figcaption>
          </figure>
        </div>
      ) : null}
    </Wrapper>
  );
}
