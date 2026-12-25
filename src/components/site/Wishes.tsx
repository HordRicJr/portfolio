"use client";

import dynamic from "next/dynamic";
import { useState, useSyncExternalStore } from "react";
import { feastAt, feastKey, parseFeast, readWish, untilNextFeast, type FeastKey } from "@/lib/feasts";
import type { Dictionary, Locale } from "@/lib/i18n";
import { nameWords } from "@/lib/nameLetters";

type Copy = Dictionary["wishes"];

/** Only downloaded by those who open it. */
const loadGreeting = () => import("./Greeting");
const Greeting = dynamic(loadGreeting, { ssr: false });

/** On this computer, "/?fete=annee-2027" shows a greeting before its time. */
function preview() {
  if (!/^(localhost|127\.0\.0\.1)$/.test(window.location.hostname)) return null;
  return parseFeast(new URLSearchParams(window.location.search).get("fete") ?? "");
}

const currentFeast = (): FeastKey | null => {
  const feast = preview() ?? feastAt(new Date());
  return feast && feastKey(feast);
};

/** Calls back at midnight in Lomé on the days when the greeting changes. */
function onFeastChange(update: () => void) {
  let timer: ReturnType<typeof setTimeout>;
  const wait = () => {
    // Browsers cannot count more than 24 days, so long waits are cut in pieces.
    timer = setTimeout(() => {
      update();
      wait();
    }, Math.min(untilNextFeast(new Date()), 3_600_000));
  };
  wait();
  // A phone stops its clocks while the page is hidden.
  document.addEventListener("visibilitychange", update);
  return () => {
    clearTimeout(timer);
    document.removeEventListener("visibilitychange", update);
  };
}

const onHashChange = (update: () => void) => {
  window.addEventListener("hashchange", update);
  return () => window.removeEventListener("hashchange", update);
};
const currentHash = () => window.location.hash;

type Props = {
  locale: Locale;
  copy: Copy;
  /** The feast when the page was made; the browser corrects it if the page is a little old. */
  initial: FeastKey | null;
};

/** A band that opens the greeting of the season, and the greeting someone was sent. */
export function Wishes({ locale, copy, initial }: Props) {
  const key = useSyncExternalStore(onFeastChange, currentFeast, () => initial);
  const hash = useSyncExternalStore(onHashChange, currentHash, () => "");
  const [isOpen, setIsOpen] = useState(false);

  const feast = key && parseFeast(key);
  const received = hash.startsWith("#voeux=") ? readWish(hash, new Date()) : null;
  const wish = received ?? (isOpen && feast ? { ...feast, to: "", from: "" } : null);

  const close = () => {
    setIsOpen(false);
    if (!received) return;
    // The names leave the address, so that reloading does not open the greeting again.
    window.history.replaceState(window.history.state, "", window.location.pathname + window.location.search);
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  };

  return (
    <>
      {feast ? (
        <button
          type="button"
          className={`feast feast--${feast.kind}`}
          onPointerEnter={() => void loadGreeting()}
          onClick={() => setIsOpen(true)}
        >
          <span className="feast__title">{copy[feast.kind].title}</span>
          <span className="feast__words" aria-hidden>
            {nameWords(copy[feast.kind].title).map((word, w) => (
              <span key={w}>
                {word.map(({ char, motif }, i) => (
                  <span key={i} className="feast__letter">
                    <i style={{ backgroundImage: `url(/wax/letter-${motif}.svg)` }} />
                    {char}
                  </span>
                ))}
              </span>
            ))}
          </span>
          <span className="feast__open">{copy[feast.kind].open.replace("{year}", String(feast.year))}</span>
        </button>
      ) : null}
      {wish ? <Greeting key={hash} locale={locale} copy={copy} wish={wish} onClose={close} /> : null}
    </>
  );
}
