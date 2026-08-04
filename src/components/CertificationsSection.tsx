"use client";

import { Award, Download, FileText } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";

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
        <p className="mt-10 text-sm text-[var(--muted)]">
          {dict.certifications.empty}
        </p>
      ) : (
        <ul className="mt-8 grid gap-3">
          {certifications.map((cert) => {
            const title = locale === "fr" ? cert.titleFr : cert.titleEn;
            const meta = [cert.issuer, cert.year].filter(Boolean).join(" · ");
            return (
              <li key={cert.id}>
                <a
                  href={cert.fileUrl}
                  download
                  target="_blank"
                  rel="noreferrer"
                  className="mask-frame flex items-center gap-4 rounded-2xl p-5 transition hover:border-[var(--gold)]/50"
                >
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--card-border)] text-[var(--gold)]">
                    <Award className="h-5 w-5" strokeWidth={1.5} />
                  </div>
                  <div className="min-w-0 flex-1 text-left">
                    <p className="font-display text-lg font-semibold text-[var(--ink)]">
                      {title}
                    </p>
                    {meta ? (
                      <p className="mt-0.5 text-sm text-[var(--muted)]">{meta}</p>
                    ) : null}
                    <p className="mt-1 inline-flex items-center gap-1.5 text-xs uppercase tracking-wider text-[var(--gold)]">
                      <FileText className="h-3.5 w-3.5" strokeWidth={1.75} />
                      PDF
                    </p>
                  </div>
                  <Download
                    className="h-5 w-5 shrink-0 text-[var(--gold)]"
                    strokeWidth={1.75}
                  />
                </a>
              </li>
            );
          })}
        </ul>
      )}
    </Wrapper>
  );
}
