"use client";

import { useState } from "react";
import { Award, Download, ExternalLink, FileText, ImageIcon } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";
import { certKindLabel, isImageFile } from "@/lib/certMedia";

export type CertificationItem = {
  id: number;
  titleFr: string;
  titleEn: string;
  issuer: string | null;
  year: string | null;
  fileUrl: string;
};

type Props = {
  dict: Dictionary;
  locale: Locale;
  certifications: CertificationItem[];
  embedded?: boolean;
};

export function CertificationsSection({
  dict,
  locale,
  certifications,
  embedded,
}: Props) {
  const Wrapper = embedded ? "div" : "section";
  const [activeId, setActiveId] = useState(certifications[0]?.id ?? null);
  const active =
    certifications.find((c) => c.id === activeId) ?? certifications[0] ?? null;
  const activeTitle = active
    ? locale === "fr"
      ? active.titleFr
      : active.titleEn
    : "";
  const activeMeta = active
    ? [active.issuer, active.year].filter(Boolean).join(" · ")
    : "";
  const activeIsImage = active ? isImageFile({ url: active.fileUrl }) : false;
  const KindIcon = activeIsImage ? ImageIcon : FileText;

  return (
    <Wrapper
      id={embedded ? undefined : "certifications"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.certifications.label}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.certifications.title}
      </h2>
      <p className="mt-3 max-w-2xl text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.certifications.subtitle}
      </p>

      {certifications.length === 0 ? (
        <div className="mt-10 flex max-w-md flex-col items-start gap-3 border border-dashed border-[var(--line)] px-6 py-10 text-[var(--muted)]">
          <Award className="h-8 w-8 text-[var(--gold)]" strokeWidth={1.5} />
          <p className="text-sm">{dict.certifications.empty}</p>
        </div>
      ) : (
        <div className="mt-8 grid gap-6 lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)] lg:gap-8">
          <ul
            className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:overflow-visible lg:pb-0"
            role="listbox"
            aria-label={dict.certifications.title}
          >
            {certifications.map((cert) => {
              const title = locale === "fr" ? cert.titleFr : cert.titleEn;
              const meta = [cert.issuer, cert.year].filter(Boolean).join(" · ");
              const selected = active?.id === cert.id;
              return (
                <li key={cert.id} className="shrink-0 lg:shrink">
                  <button
                    type="button"
                    role="option"
                    aria-selected={selected}
                    onClick={() => setActiveId(cert.id)}
                    className={`doc-preview__pick w-full min-w-[12rem] border px-3.5 py-3 text-left transition lg:min-w-0 ${
                      selected ? "is-active" : ""
                    }`}
                  >
                    <span className="block font-display text-sm font-semibold leading-snug text-[var(--ink)]">
                      {title}
                    </span>
                    {meta ? (
                      <span className="mt-1 block text-[11px] text-[var(--muted)]">
                        {meta}
                      </span>
                    ) : (
                      <span className="mt-1 block text-[11px] uppercase tracking-wider text-[var(--gold)]">
                        {certKindLabel(cert.fileUrl)}
                      </span>
                    )}
                  </button>
                </li>
              );
            })}
          </ul>

          {active ? (
            <article className="doc-preview flex min-w-0 flex-col overflow-hidden">
              <header className="flex flex-wrap items-start justify-between gap-3 border-b border-[var(--line)] px-4 py-3 sm:px-5">
                <div className="min-w-0 text-left">
                  <p className="font-display text-lg font-semibold text-[var(--ink)] sm:text-xl">
                    {activeTitle}
                  </p>
                  {activeMeta ? (
                    <p className="mt-0.5 text-sm text-[var(--muted)]">
                      {activeMeta}
                    </p>
                  ) : null}
                  <p className="mt-1 inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-[var(--gold)]">
                    <KindIcon className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {certKindLabel(active.fileUrl)} · {dict.certifications.preview}
                  </p>
                </div>
                <div className="flex shrink-0 items-center gap-2">
                  <a
                    href={active.fileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full border border-[var(--card-border)] bg-[var(--card)] px-3 py-1.5 text-xs font-medium text-[var(--ink)] transition hover:border-[var(--gold)] hover:text-[var(--gold)]"
                  >
                    <ExternalLink className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {dict.certifications.open}
                  </a>
                  <a
                    href={active.fileUrl}
                    download
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-full bg-[var(--gold)] px-3 py-1.5 text-xs font-semibold text-[var(--on-accent)] transition hover:bg-[var(--gold-bright)]"
                  >
                    <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                    {dict.certifications.download}
                  </a>
                </div>
              </header>

              <div className="doc-preview__stage relative bg-[var(--bg-soft)]">
                {activeIsImage ? (
                  <div className="flex max-h-[min(75vh,720px)] min-h-[280px] items-center justify-center overflow-auto p-4 sm:p-6">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      key={active.id}
                      src={active.fileUrl}
                      alt={activeTitle}
                      className="doc-preview__image max-h-[min(70vh,680px)] w-auto max-w-full object-contain shadow-sm"
                    />
                  </div>
                ) : (
                  <iframe
                    key={active.id}
                    title={activeTitle}
                    src={`${active.fileUrl}#toolbar=0&navpanes=0&view=FitH`}
                    className="doc-preview__frame h-[min(70vh,560px)] w-full border-0 bg-white lg:h-[min(75vh,680px)]"
                  />
                )}
              </div>
            </article>
          ) : null}
        </div>
      )}
    </Wrapper>
  );
}
