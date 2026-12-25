"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import { Cloth } from "@/components/cloth/Cloth";
import { Bow, NightCloth } from "@/components/cloth/feasts";
import { PERSON } from "@/content/profile";
import { NAME_LENGTH, wishHash, type Wish } from "@/lib/feasts";
import { localePath, type Dictionary, type Locale } from "@/lib/i18n";
import { NewYearPass } from "./NewYearPass";

type Props = { locale: Locale; copy: Dictionary["wishes"]; wish: Wish; onClose: () => void };

/** The greeting itself: a gift wrapped in cloth, or the first flight of the year. */
export default function Greeting({ locale, copy, wish, onClose }: Props) {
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
      {kind === "annee" ? <NightCloth /> : null}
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
              <Cloth motif="noel" size={150} />
            </div>
            <div className="wish__flap wish__flap--right" aria-hidden>
              <Cloth motif="noel" size={150} />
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
