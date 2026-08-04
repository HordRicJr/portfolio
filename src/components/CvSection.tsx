"use client";

import { useState } from "react";
import { Download, ExternalLink, FileText } from "lucide-react";
import type { Dictionary } from "@/lib/i18n";

type Props = {
  dict: Dictionary;
  cvPdfUrlFr?: string | null;
  cvPdfUrlEn?: string | null;
  /** @deprecated fallback FR */
  cvPdfUrl?: string | null;
  embedded?: boolean;
};

function CvPreview({
  href,
  label,
  lang,
  downloadLabel,
  openLabel,
}: {
  href: string;
  label: string;
  lang: string;
  downloadLabel: string;
  openLabel: string;
}) {
  return (
    <article className="doc-preview flex w-full flex-col overflow-hidden">
      <header className="flex items-center justify-between gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-5">
        <div className="min-w-0 text-left">
          <p className="font-display text-base font-semibold text-[var(--ink)] sm:text-lg">
            {label}
          </p>
          <p className="text-[10px] font-semibold uppercase tracking-[0.16em] text-[var(--muted)]">
            PDF · {lang}
          </p>
        </div>
        <div className="flex shrink-0 items-center gap-2">
          <a
            href={href}
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
          >
            <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
            {openLabel}
          </a>
          <a
            href={href}
            download
            target="_blank"
            rel="noreferrer"
            className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[var(--on-accent)] transition hover:bg-[var(--gold-bright)]"
          >
            <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
            {downloadLabel}
          </a>
        </div>
      </header>

      <div className="doc-preview__stage relative bg-[var(--bg-soft)]">
        <iframe
          title={label}
          src={`${href}#toolbar=0&navpanes=0&view=FitH`}
          className="doc-preview__frame h-[min(42vh,320px)] w-full border-0 bg-white sm:h-[min(48vh,380px)]"
        />
        <div className="pointer-events-none absolute inset-x-0 bottom-0 flex justify-center bg-gradient-to-t from-[var(--bg-soft)] to-transparent pb-3 pt-10 sm:hidden">
          <span className="rounded-full border border-[var(--card-border)] bg-[var(--card)] px-3 py-1 text-[10px] font-semibold uppercase tracking-wider text-[var(--muted)]">
            {openLabel}
          </span>
        </div>
      </div>
    </article>
  );
}

/** Public CV = PDF FR + EN with readable previews. */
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
  const versions = [
    hrefFr
      ? { href: hrefFr, label: dict.cv.downloadFr, lang: "FR" as const }
      : null,
    hrefEn
      ? { href: hrefEn, label: dict.cv.downloadEn, lang: "EN" as const }
      : null,
  ].filter(Boolean) as { href: string; label: string; lang: "FR" | "EN" }[];

  const [active, setActive] = useState(0);
  const current = versions[active] ?? versions[0];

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
      <p className="mt-3 max-w-lg text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.cv.subtitle}
      </p>

      {!hasAny ? (
        <div className="mt-10 flex w-full max-w-md flex-col items-center gap-3 border border-dashed border-[var(--line)] px-6 py-12 text-[var(--muted)]">
          <FileText className="h-8 w-8 text-[var(--gold)]" strokeWidth={1.5} />
          <p className="text-sm">{dict.cv.empty}</p>
        </div>
      ) : (
        <div className="mt-8 w-full max-w-4xl">
          {versions.length > 1 ? (
            <div
              className="mb-4 flex justify-center gap-2"
              role="tablist"
              aria-label="CV language"
            >
              {versions.map((v, i) => (
                <button
                  key={v.lang}
                  type="button"
                  role="tab"
                  aria-selected={active === i}
                  onClick={() => setActive(i)}
                  className={`rounded-full px-4 py-2 text-xs font-semibold uppercase tracking-[0.14em] transition ${
                    active === i
                      ? "bg-[var(--gold)] text-[var(--on-accent)]"
                      : "border border-[var(--card-border)] text-[var(--muted)] hover:border-[var(--gold)] hover:text-[var(--gold)]"
                  }`}
                >
                  {v.lang}
                </button>
              ))}
            </div>
          ) : null}

          {current ? (
            <CvPreview
              href={current.href}
              label={current.label}
              lang={current.lang}
              downloadLabel={dict.cv.download}
              openLabel={dict.cv.open}
            />
          ) : null}
        </div>
      )}
    </Wrapper>
  );
}
