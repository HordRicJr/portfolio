"use client";

import { useEffect, useRef, useState } from "react";

/** Reading a PDF takes a large library: it loads only when a PDF is about to be seen. */
async function openPdf(url: string) {
  // The "legacy" build also runs on phones that are a few years old.
  const { getDocument, GlobalWorkerOptions } = await import("pdfjs-dist/legacy/build/pdf.mjs");
  GlobalWorkerOptions.workerSrc ||= new URL("pdfjs-dist/legacy/build/pdf.worker.min.mjs", import.meta.url).href;
  return getDocument({ url });
}

type Props = {
  src: string;
  /** Says what the pages show. Leave it out when a title next to them already does. */
  label?: string;
  /** Only the cover, for a thumbnail. */
  firstOnly?: boolean;
  className?: string;
};

/**
 * Draws a PDF in the page, each sheet as large as the box allows. The browser's own
 * reader is not used: phones do not show it inside a page. Give it `key={src}`.
 */
export function PdfPages({ src, label, firstOnly = false, className = "" }: Props) {
  const box = useRef<HTMLSpanElement>(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    const host = box.current!;
    let stopped = false;
    let close = () => {};

    const draw = async () => {
      const task = await openPdf(src);
      close = () => void task.destroy();
      if (stopped) return close();
      const pdf = await task.promise;
      const density = Math.min(Math.max(window.devicePixelRatio, 1.5), 3);
      for (let n = 1; n <= (firstOnly ? 1 : pdf.numPages); n++) {
        const page = await pdf.getPage(n);
        const { width, height } = page.getViewport({ scale: 1 });
        const fit = Math.min(host.clientWidth / width, host.clientHeight / height);
        const viewport = page.getViewport({ scale: fit * density });
        const canvas = document.createElement("canvas");
        canvas.width = viewport.width;
        canvas.height = viewport.height;
        await page.render({ canvas, viewport }).promise;
        if (stopped) return;
        host.append(canvas);
      }
    };

    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        draw().catch((error) => {
          if (stopped) return;
          console.warn("PDF preview failed", error);
          setFailed(true);
        });
      },
      { rootMargin: "300px" },
    );
    observer.observe(host);
    return () => {
      stopped = true;
      observer.disconnect();
      close();
      host.replaceChildren();
    };
  }, [src, firstOnly]);

  // React never puts anything in the box itself: its content belongs to the effect.
  return failed ? (
    <span className={`pdf pdf--failed ${className}`}>PDF</span>
  ) : (
    <span ref={box} className={`pdf ${className}`} {...(label ? { role: "img", "aria-label": label, tabIndex: 0 } : { "aria-hidden": true })} />
  );
}
