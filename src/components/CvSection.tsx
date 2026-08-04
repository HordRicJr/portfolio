"use client";

import { Download, FileText } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

type Props = {
  dict: Dictionary;
  cvPdfUrlFr?: string | null;
  cvPdfUrlEn?: string | null;
  /** @deprecated fallback FR */
  cvPdfUrl?: string | null;
  embedded?: boolean;
};

function CvLink({
  href,
  title,
  hint,
}: {
  href: string;
  title: string;
  hint: string;
}) {
  return (
    <a
      href={href}
      download
      target="_blank"
      rel="noreferrer"
      className="mask-frame inline-flex items-center gap-3 rounded-2xl px-6 py-5 text-sm text-gold-soft transition hover:border-gold-soft/60 hover:bg-gold-soft/10"
    >
      <FileText className="h-6 w-6 shrink-0" strokeWidth={1.5} />
      <span className="text-left">
        <span className="block font-display text-lg text-[var(--ink)]">{title}</span>
        <span className="mt-0.5 block text-xs uppercase tracking-wider text-[var(--muted)]">
          {hint}
        </span>
      </span>
      <Download className="ml-2 h-5 w-5 shrink-0" strokeWidth={1.75} />
    </a>
  );
}

/** Public CV = PDF FR + EN (upload via admin). */
export function CvSection({
  dict,
  cvPdfUrlFr,
  cvPdfUrlEn,
  cvPdfUrl,
  embedded,
}: Props) {
  const Wrapper = embedded ? "div" : "section";
  const hrefFr = cvPdfUrlFr || cvPdfUrl || null;
  const hrefEn = cvPdfUrlEn || null;
  const hasAny = Boolean(hrefFr || hrefEn);

  return (
    <Wrapper
      id={embedded ? undefined : "cv"}
      className={
        embedded
          ? "flex w-full flex-col items-center text-center"
          : "chapter-shell"
      }
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.nav.cv}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.cv.title}
      </h2>
      <p className="mt-3 max-w-md text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.cv.subtitle}
      </p>

      {hasAny ? (
        <div className="mt-10 flex flex-col items-stretch gap-3 sm:flex-row sm:justify-center">
          {hrefFr ? (
            <CvLink href={hrefFr} title={dict.cv.downloadFr} hint="PDF · FR" />
          ) : null}
          {hrefEn ? (
            <CvLink href={hrefEn} title={dict.cv.downloadEn} hint="PDF · EN" />
          ) : null}
        </div>
      ) : null}
    </Wrapper>
  );
}
