"use client";

import { createContext, useContext, type MouseEvent, type ReactNode } from "react";
import { useSearchParams } from "next/navigation";

export const PAGES = [
  { id: "accueil", label: "Accueil" },
  { id: "rendez-vous", label: "Rendez-vous" },
  { id: "certificats", label: "Certificats" },
  { id: "photos", label: "Photos" },
  { id: "projets", label: "Projets" },
  { id: "evenements", label: "Événements" },
  { id: "presentation", label: "Présentation" },
  { id: "cv", label: "CV" },
] as const;
export type PageId = (typeof PAGES)[number]["id"];

export const NEW = "nouveau";

/** The open page and record are in the address, so reloading and "back" work. */
export function useOpenPage() {
  const params = useSearchParams();
  const page = PAGES.find(({ id }) => id === params.get("page"))?.id ?? "accueil";
  return { page, item: params.get("fiche") };
}

const address = (page: PageId, item?: string) => `?page=${page}${item ? `&fiche=${item}` : ""}`;

export function openPage(page: PageId, item?: string) {
  window.history.pushState(null, "", address(page, item));
}

type LinkProps = { page: PageId; item?: string; className?: string; current?: boolean; children: ReactNode };

/** Changes page without asking the server again. */
export function PageLink({ page, item, className, current, children }: LinkProps) {
  const onClick = (event: MouseEvent) => {
    if (event.metaKey || event.ctrlKey || event.shiftKey) return;
    event.preventDefault();
    openPage(page, item);
  };
  return (
    <a href={address(page, item)} className={className} aria-current={current ? "page" : undefined} onClick={onClick}>
      {children}
    </a>
  );
}

export type Send = (
  request: { path: string; method: "POST" | "PATCH" | "DELETE"; body?: object | FormData },
  done: string,
) => Promise<boolean>;

type AdminTools = {
  /** Sends a change, says how it went, then reloads the lists. */
  send: Send;
  isBusy: boolean;
  /** Shows a message; an empty one clears the last. */
  tell: (message: string, isError?: boolean) => void;
  /** The last thing that went wrong. An open form repeats it, since it covers the page. */
  error: string | null;
  /** Time of the page load, so that server and browser agree on what is past. */
  now: string;
};

export const AdminContext = createContext<AdminTools | null>(null);

export function useAdmin(): AdminTools {
  const tools = useContext(AdminContext);
  if (!tools) throw new Error("useAdmin is only available inside the dashboard");
  return tools;
}
