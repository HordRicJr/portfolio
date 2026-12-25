"use client";

import { useRef, useState, type ReactNode } from "react";
import { flushSync } from "react-dom";

type Props = {
  /** What the button opens, "Voir les 8 autres projets". */
  label: string;
  less: string;
  /** Completes the label for screen readers when several buttons read the same. */
  about?: string;
  children: ReactNode;
};

/**
 * On a phone, hides the parts of a section marked "more__rest" behind a button.
 * On larger screens everything shows and there is no button. The hidden parts stay
 * in the page, for search engines and for whoever turns the phone.
 */
export function More({ label, less, about, children }: Props) {
  const [isOpen, setIsOpen] = useState(false);
  const button = useRef<HTMLButtonElement>(null);

  const toggle = () => {
    flushSync(() => setIsOpen(!isOpen));
    // What was above has just gone: without this, the reader lands further down the page.
    if (isOpen) button.current?.scrollIntoView({ block: "nearest", behavior: "instant" });
  };

  return (
    <div className="more" data-open={isOpen || undefined}>
      {children}
      <button type="button" ref={button} className="more__button" aria-expanded={isOpen} onClick={toggle}>
        {isOpen ? less : label}
        {about ? <span className="sr-only"> ({about})</span> : null}
      </button>
    </div>
  );
}
