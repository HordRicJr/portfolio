"use client";

import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { flushSync } from "react-dom";
import { Medallion } from "@/components/cloth/Medallion";
import { DYE } from "@/components/cloth/motifs";
import { DYE_COUNT, firstDye, NamePrint, printSize } from "@/components/cloth/NamePrint";
import { fileSlug, newCanvas, pngFile, saveFile, svgImage, wrapLines } from "@/lib/browserImage";
import type { Dictionary } from "@/lib/i18n";
import { nameWords } from "@/lib/nameLetters";
import { Selvedge } from "./Selvedge";

/** Phone wallpaper, drawn at twice the size of its SVG. */
const WIDTH = 1080;
const HEIGHT = 1920;
const MARGIN = 60;

/** The cloth, with its name and its alphabet on the white edge. */
async function drawCloth(svg: SVGSVGElement, signature: string, alphabet: string[]) {
  const { canvas, context } = newCanvas(WIDTH, HEIGHT);
  context.drawImage(await svgImage(svg, WIDTH, HEIGHT, 2), 0, 0);

  const family = getComputedStyle(document.body).fontFamily;
  context.font = `500 25px ${family}`;
  const lines = wrapLines(context, alphabet, ", ", WIDTH - MARGIN * 2);
  const edge = 112 + lines.length * 36;
  context.fillStyle = DYE.white;
  context.fillRect(0, HEIGHT - edge, WIDTH, edge);
  context.fillStyle = DYE.ink;
  context.textAlign = "center";
  context.textBaseline = "middle";
  lines.forEach((line, i) => context.fillText(line, WIDTH / 2, HEIGHT - edge + 104 + i * 36));
  context.font = `700 34px ${family}`;
  context.fillText(signature, WIDTH / 2, HEIGHT - edge + 52, WIDTH - MARGIN * 2);
  return canvas;
}

/** Printed before the size of the window is known. */
const DESKTOP = printSize(1440, 900);
/** The least that fills the downloaded image. */
const IMAGE = printSize(WIDTH / 2, HEIGHT / 2);

const noChange = () => () => {};
const sharesImages = () =>
  navigator.canShare?.({ files: [new File([], "wax.png", { type: "image/png" })] }) ?? false;

type Props = { copy: Dictionary["nameCloth"]; ownerName: string };

/** Visitors type their full name and get a cloth that spells it. Nothing leaves the browser. */
export function NameCloth({ copy, ownerName }: Props) {
  const [name, setName] = useState("");
  const [turn, setTurn] = useState(0);
  const [failed, setFailed] = useState(false);
  const section = useRef<HTMLElement>(null);
  // Printing is heavy for a slow phone: the cloth waits for a short pause in the typing.
  const [printed, setPrinted] = useState("");
  useEffect(() => {
    const pause = setTimeout(() => setPrinted(name), 160);
    return () => clearTimeout(pause);
  }, [name]);

  const [size, setSize] = useState(DESKTOP);
  const stage = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const observer = new ResizeObserver(([{ contentRect }]) => {
      const fit = printSize(contentRect.width, contentRect.height);
      const columns = Math.max(fit.columns, IMAGE.columns);
      const rows = Math.max(fit.rows, IMAGE.rows);
      setSize((now) => (now.columns === columns && now.rows === rows ? now : { columns, rows }));
    });
    observer.observe(stage.current!);
    return () => observer.disconnect();
  }, []);

  const canShare = useSyncExternalStore(noChange, sharesImages, () => false);

  const read = (text: string) => {
    const typed = nameWords(text);
    const words = typed.length ? typed : nameWords(ownerName);
    const shownName = typed.length ? text.trim().replace(/\s+/g, " ") : ownerName;
    return {
      words,
      shownName,
      signature: copy.signature.replace("{name}", shownName),
      letters: [...new Map(words.flat().map((letter) => [letter.motif, letter])).values()],
    };
  };
  const { words, signature, letters } = read(printed);

  const make = async (deliver: (file: File) => void | Promise<void>) => {
    // "Enter" can come before the pause: print the last letters first.
    flushSync(() => setPrinted(name));
    const { shownName, signature, letters } = read(name);
    const svg = section.current?.querySelector<SVGSVGElement>("svg.name-cloth__cloth");
    if (!svg) return;
    setFailed(false);
    try {
      const alphabet = letters.map(({ char, motif }) => `${char} ${copy.alphabet[motif]}`);
      const canvas = await drawCloth(svg, signature, alphabet);
      await deliver(await pngFile(canvas, `wax-${fileSlug(shownName)}.png`));
    } catch (error) {
      // Closing the share sheet is not a failure.
      if (!(error instanceof DOMException && error.name === "AbortError")) setFailed(true);
    }
  };

  return (
    <section className="name-cloth" id="cloth" aria-labelledby="cloth-title" ref={section}>
      <div className="name-cloth__stage" ref={stage}>
        <NamePrint
          words={words}
          dye={(firstDye(words) + turn) % DYE_COUNT}
          id="name-print"
          {...size}
          className="name-cloth__cloth"
        />
        <div className="wrap">
          <div className="label name-cloth__label">
            <h2 id="cloth-title">{copy.title}</h2>
            <p>{copy.intro}</p>
            <form
              onSubmit={(event) => {
                event.preventDefault();
                void make(saveFile);
              }}
            >
              <label htmlFor="cloth-name">{copy.label}</label>
              <input
                id="cloth-name"
                value={name}
                onChange={(event) => setName(event.target.value)}
                maxLength={48}
                autoComplete="off"
                spellCheck={false}
                aria-describedby="cloth-note"
              />
              <div className="name-cloth__alphabet">
                <p id="cloth-alphabet">{copy.legend}</p>
                <ul aria-labelledby="cloth-alphabet">
                  {letters.map(({ char, motif }) => (
                    <li key={motif}>
                      <Medallion letter={motif} />
                      <strong>{char}</strong> <span>{copy.alphabet[motif]}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <div className="actions">
                <button type="submit" className="button">
                  {copy.download}
                </button>
                {canShare ? (
                  <button
                    type="button"
                    className="button button--line"
                    onClick={() => void make((file) => navigator.share({ files: [file], title: signature }))}
                  >
                    {copy.share}
                  </button>
                ) : null}
                <button
                  type="button"
                  className="button button--line"
                  onClick={() => setTurn((value) => value + 1)}
                >
                  {copy.dye}
                </button>
              </div>
            </form>
            <p className="meta" id="cloth-note">
              {copy.note}
            </p>
            {failed ? <p role="alert">{copy.error}</p> : null}
          </div>
        </div>
      </div>
      <Selvedge text={signature} />
    </section>
  );
}
