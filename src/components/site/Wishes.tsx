"use client";

import { useEffect, useRef, useState, useSyncExternalStore, type ReactNode } from "react";
import { Cloth } from "@/components/cloth/Cloth";
import { Bow, CHRISTMAS, NightCloth } from "@/components/cloth/feasts";
import { Medallion } from "@/components/cloth/Medallion";
import { PERSON } from "@/content/profile";
import { feastAt, feastKey, NAME_LENGTH, parseFeast, readWish, untilNextFeast, wishHash, type FeastKey, type Wish } from "@/lib/feasts";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { nameWords } from "@/lib/nameLetters";
import { NewYearPass } from "./NewYearPass";

type Copy = Dictionary["wishes"];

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
        <button type="button" className={`feast feast--${feast.kind}`} onClick={() => setIsOpen(true)}>
          <span className="sr-only">{copy[feast.kind].title}. </span>
          <span className="feast__words" aria-hidden>
            {nameWords(copy[feast.kind].title).map((word, w) => (
              <span key={w}>
                {word.map(({ char, motif }, i) => (
                  <span key={i} className="feast__letter">
                    <Medallion letter={motif} />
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

type GreetingProps = { locale: Locale; copy: Copy; wish: Wish; onClose: () => void };

/** The greeting itself: a gift wrapped in cloth, or the first flight of the year. */
function Greeting({ locale, copy, wish, onClose }: GreetingProps) {
  const { kind, year } = wish;
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [to, setTo] = useState("");
  const [from, setFrom] = useState("");
  const [isCopied, setIsCopied] = useState(false);
  const texts = copy[kind];
  const filled = (text: string) => text.replace("{year}", String(year));

  useEffect(() => {
    if (!dialog.current?.open) dialog.current?.showModal();
    heading.current?.focus();
  }, []);

  // What the visitor types is shown at once, as the next person will read it.
  const name = to.trim() || wish.to;
  const sender = from.trim() || (to.trim() ? "" : wish.from);
  const title = kind === "annee" ? `${texts.title} ${year}` : texts.title;

  const link = window.location.origin + localePath(locale) + wishHash({ kind, year, to, from });
  const invitation = filled(texts.share);
  const message = `${to.trim() ? `${to.trim()}, ${invitation}` : invitation[0].toUpperCase() + invitation.slice(1)} ${link}`;

  const send: ReactNode = (
    <>
      <a className="button" href={`https://wa.me/?text=${encodeURIComponent(message)}`} target="_blank" rel="noopener noreferrer">
        {copy.whatsapp}
      </a>
      <button
        type="button"
        className="button button--line"
        onClick={() => void navigator.clipboard.writeText(link).then(() => setIsCopied(true))}
      >
        {copy.copy}
      </button>
    </>
  );

  return (
    <dialog
      ref={dialog}
      className={`wish wish--${kind}`}
      aria-labelledby="wish-title"
      onClose={onClose}
      onClick={(event) => {
        if (event.target === event.currentTarget) dialog.current?.close();
      }}
    >
      {kind === "annee" ? <NightCloth className="wish__night" /> : null}
      <div className="wish__gift">
        <div className="wish__card">
          <button type="button" className="button button--line button--small wish__close" onClick={() => dialog.current?.close()}>
            {copy.close}
          </button>
          <h2 id="wish-title" ref={heading} tabIndex={-1}>
            {title}
            {name ? `, ${name}` : ""}
          </h2>
          <p className="lead">{filled(texts.text)}</p>
          <p className="wish__from">
            {sender ? <span>{copy.from.replace("{name}", sender)}</span> : null}
            <strong>
              {PERSON.familyName} {PERSON.givenNames}
            </strong>
          </p>
          <form className="wish__send" onSubmit={(event) => event.preventDefault()}>
            <h3>{texts.send}</h3>
            <div className="wish__names">
              <label>
                {texts.to}
                <input
                  value={to}
                  maxLength={NAME_LENGTH}
                  autoComplete="off"
                  spellCheck={false}
                  onChange={(event) => {
                    setTo(event.target.value);
                    setIsCopied(false);
                  }}
                />
              </label>
              <label>
                {copy.yourName}
                <input
                  value={from}
                  maxLength={NAME_LENGTH}
                  autoComplete="given-name"
                  spellCheck={false}
                  onChange={(event) => {
                    setFrom(event.target.value);
                    setIsCopied(false);
                  }}
                />
              </label>
            </div>
            {kind === "annee" ? (
              <NewYearPass locale={locale} copy={copy} year={year} name={name} send={send} />
            ) : (
              <div className="actions">{send}</div>
            )}
            <p role="status">{isCopied ? copy.copied : ""}</p>
          </form>
        </div>
        {kind === "noel" ? (
          <>
            <div className="wish__flap wish__flap--left" aria-hidden>
              <Cloth motif={CHRISTMAS} id="wrap-left" size={150} />
            </div>
            <div className="wish__flap wish__flap--right" aria-hidden>
              <Cloth motif={CHRISTMAS} id="wrap-right" size={150} />
            </div>
            <svg className="wish__bow" viewBox="-90 -52 180 130" aria-hidden focusable="false">
              <Bow />
            </svg>
          </>
        ) : null}
      </div>
    </dialog>
  );
}
