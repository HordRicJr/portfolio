"use client";

import { useState } from "react";
import { Camera, MapPin } from "lucide-react";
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
  const [activeId, setActiveId] = useState(moments[0]?.id ?? null);
  const active =
    moments.find((m) => m.id === activeId) ?? moments[0] ?? null;
  const title = active
    ? locale === "fr"
      ? active.titleFr
      : active.titleEn
    : "";
  const caption = active
    ? locale === "fr"
      ? active.captionFr
      : active.captionEn
    : "";
  const meta = active
    ? [active.location, active.takenAt].filter(Boolean).join(" · ")
    : "";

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
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,17rem)] lg:gap-8">
          <article className="moment-stage relative overflow-hidden border border-[var(--line)] bg-[var(--bg-soft)]">
            {active ? (
              <>
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={active.id}
                  src={active.imageUrl}
                  alt={title}
                  className="moment-stage__img h-[min(62vh,520px)] w-full object-cover lg:h-[min(68vh,600px)]"
                />
                <div className="moment-stage__copy absolute inset-x-0 bottom-0 bg-gradient-to-t from-[var(--ink)]/85 via-[var(--ink)]/45 to-transparent px-5 pb-5 pt-16 text-left sm:px-7 sm:pb-7">
                  <h3 className="font-display text-2xl font-semibold text-[#fffaf3] sm:text-3xl">
                    {title}
                  </h3>
                  {caption ? (
                    <p className="mt-2 max-w-xl text-sm leading-relaxed text-[#f4efe8]/90 sm:text-[15px]">
                      {caption}
                    </p>
                  ) : null}
                  {meta ? (
                    <p className="mt-3 inline-flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-[#d4a08a]">
                      <MapPin className="h-3.5 w-3.5" strokeWidth={1.75} />
                      {meta}
                    </p>
                  ) : null}
                </div>
              </>
            ) : null}
          </article>

          <ul
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            role="listbox"
            aria-label={dict.moments.title}
          >
            {moments.map((m) => {
              const t = locale === "fr" ? m.titleFr : m.titleEn;
              const selected = active?.id === m.id;
              return (
                <li key={m.id} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setActiveId(m.id)}
                    className={`moment-thumb group relative block w-[8.5rem] overflow-hidden border text-left transition lg:w-full ${
                      selected ? "is-active" : ""
                    }`}
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt=""
                      className="h-24 w-full object-cover lg:h-28"
                    />
                    <span className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 to-transparent px-2.5 pb-2 pt-6">
                      <span className="block truncate font-display text-xs font-semibold text-white">
                        {t}
                      </span>
                    </span>
                  </button>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </Wrapper>
  );
}
