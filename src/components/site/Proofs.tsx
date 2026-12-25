"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { PdfPages } from "@/components/PdfPages";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { Proof } from "@/lib/site";

type Props = { locale: Locale; copy: Dictionary["proofs"]; moments: Proof[]; certifications: Proof[] };

/** The first sheet of a PDF. If the server could not draw it, the browser does. */
function Cover({ proof: { src, cover } }: { proof: Proof }) {
  const [failed, setFailed] = useState(!cover);
  if (failed || !cover) return <PdfPages src={src} firstOnly />;
  return <Image src={cover} alt="" fill unoptimized onError={() => setFailed(true)} />;
}

/** Photos and certificates. Images and PDFs are shown as tiles and open in a viewer. */
export function Proofs({ locale, copy, moments, certifications }: Props) {
  const proofs = [...moments, ...certifications];
  const [openId, setOpenId] = useState<string | null>(null);
  const dialog = useRef<HTMLDialogElement>(null);
  const position = proofs.findIndex((p) => p.id === openId);
  const current = proofs[position];

  useEffect(() => {
    if (current && !dialog.current?.open) dialog.current?.showModal();
  }, [current]);

  if (proofs.length === 0) return null;

  const move = (by: number) => setOpenId(proofs[(position + by + proofs.length) % proofs.length].id);

  const group = (title: string, items: Proof[], kind: string) =>
    items.length === 0 ? null : (
      <div>
        <h2>{title}</h2>
        <ul className={`proofs__list proofs__list--${kind}`}>
          {items.map((item) => (
            <li key={item.id}>
              <button type="button" onClick={() => setOpenId(item.id)}>
                <span className="proofs__frame">
                  {item.isImage ? (
                    <Image src={item.src} alt="" fill sizes="(max-width: 760px) 80vw, 400px" />
                  ) : (
                    <Cover key={item.src} proof={item} />
                  )}
                </span>
                <span className="sr-only">{copy.open} </span>
                <strong>{item.title[locale]}</strong>
              </button>
              {item.caption?.[locale] ? <p>{item.caption[locale]}</p> : null}
              {item.meta ? <p className="meta">{item.meta}</p> : null}
            </li>
          ))}
        </ul>
      </div>
    );

  return (
    <section className="section wrap proofs">
      {group(copy.moments, moments, "moments")}
      {group(copy.certifications, certifications, "certs")}
      <dialog
        ref={dialog}
        className="viewer"
        aria-label={current?.title[locale]}
        onClose={() => setOpenId(null)}
        onClick={(event) => event.target === event.currentTarget && dialog.current?.close()}
        onKeyDown={(event) => {
          if (proofs.length < 2) return;
          if (event.key === "ArrowRight") move(1);
          if (event.key === "ArrowLeft") move(-1);
        }}
      >
        {current ? (
          <>
            <div
              className="viewer__stage"
              // The picture of the first sheet holds the place while the PDF opens.
              style={current.cover ? { backgroundImage: `url("${current.cover}")` } : undefined}
            >
              {current.isImage ? (
                <Image key={current.id} src={current.src} alt={current.title[locale]} fill sizes="100vw" />
              ) : (
                <PdfPages key={current.id} src={current.src} label={current.title[locale]} />
              )}
            </div>
            <div className="viewer__bar">
              <p>
                <strong>{current.title[locale]}</strong> <span className="meta">{current.meta}</span>
              </p>
              {current.isImage ? null : (
                <a className="link" href={current.src} target="_blank" rel="noopener">
                  {copy.openFile}
                </a>
              )}
              {proofs.length > 1 ? (
                <>
                  <button type="button" className="button button--line button--small" onClick={() => move(-1)}>
                    {copy.previous}
                  </button>
                  <button type="button" className="button button--line button--small" onClick={() => move(1)}>
                    {copy.next}
                  </button>
                </>
              ) : null}
              <button type="button" className="button button--small" onClick={() => dialog.current?.close()}>
                {copy.close}
              </button>
            </div>
          </>
        ) : null}
      </dialog>
    </section>
  );
}
