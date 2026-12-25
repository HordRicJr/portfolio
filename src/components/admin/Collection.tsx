"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { PdfPages } from "@/components/PdfPages";
import type { Values } from "@/lib/adminForm";
import { NEW, PageLink, openPage, useAdmin, type PageId } from "./context";
import { Editor, type FileRule } from "./Editor";
import type { Field } from "./Fields";

type Row = { id: number; sortOrder?: number | null };

export type CollectionRules<R extends Row> = {
  page: PageId;
  path: string;
  title: string;
  intro: string;
  /** "Ajouter un certificat" */
  add: string;
  empty: string;
  fields: Field[];
  english: Field[];
  file?: FileRule;
  blank: Values;
  toValues: (row: R) => Values;
  /** What the server expects. A FormData is used when there is a file to send. */
  toBody: (values: Values, row: R | null, rows: R[]) => Record<string, unknown>;
  name: (row: R) => string;
  meta: (row: R) => string;
  isHidden?: (row: R) => boolean;
  /** Pictures are shown as tiles, the rest as lines. */
  picture?: (row: R) => { src: string; isImage: boolean };
  groups?: (rows: R[], today: string) => { title: string; rows: R[] }[];
  /** Said before deleting. */
  warning?: string;
};

function formData(body: Record<string, unknown>, file: File | null) {
  const form = new FormData();
  for (const [name, value] of Object.entries(body)) form.append(name, String(value ?? ""));
  if (file) form.append("file", file);
  return form;
}

type Props<R extends Row> = { rules: CollectionRules<R>; rows: R[]; item: string | null };

/** A list whose records can be added, changed, put first and deleted. */
export function Collection<R extends Row>({ rules, rows, item }: Props<R>) {
  const { send, isBusy, now } = useAdmin();
  const { page, path, file: fileRule, picture } = rules;
  const opened = rows.find((row) => String(row.id) === item) ?? null;
  const isOpen = item === NEW || opened !== null;
  const canSort = rows.some((row) => typeof row.sortOrder === "number") && rows.length > 1;

  const save = (values: Values, file: File | null) => {
    const body = { ...(opened ? { id: opened.id } : {}), ...rules.toBody(values, opened, rows) };
    return send(
      { path, method: opened ? "PATCH" : "POST", body: fileRule ? formData(body, file) : body },
      opened ? "Modification enregistrée. Le site est à jour." : "Publié sur le site.",
    );
  };
  const putFirst = (row: R) => {
    const body = { id: row.id, sortOrder: Math.min(...rows.map((r) => r.sortOrder ?? 0)) - 1 };
    void send({ path, method: "PATCH", body: fileRule ? formData(body, null) : body }, "Placé en tête.");
  };
  const remove = (row: R) => {
    const warning = rules.warning ?? "C’est définitif.";
    if (!window.confirm(`Supprimer « ${rules.name(row)} » ? ${warning}`)) return;
    void send({ path: `${path}?id=${row.id}`, method: "DELETE" }, "Supprimé.");
  };

  const line = (row: R): ReactNode => {
    const image = picture?.(row);
    return (
      <li key={row.id}>
        {image ? (
          <a className="tile__picture" href={image.src} target="_blank" rel="noreferrer" aria-label={`Ouvrir ${rules.name(row)}`}>
            {image.isImage ? (
              <Image src={image.src} alt="" fill sizes="20rem" />
            ) : (
              <PdfPages key={image.src} src={image.src} firstOnly />
            )}
          </a>
        ) : null}
        <div className="entry">
          <h3>{rules.name(row)}</h3>
          <p>
            {rules.isHidden?.(row) ? <strong className="tag">Masqué</strong> : null} {rules.meta(row)}
          </p>
        </div>
        <div className="entry__actions">
          <PageLink page={page} item={String(row.id)} className="link">
            Modifier<span className="sr-only"> {rules.name(row)}</span>
          </PageLink>
          {canSort && row !== rows[0] ? (
            <button type="button" className="link" disabled={isBusy} onClick={() => putFirst(row)}>
              Mettre en tête<span className="sr-only"> : {rules.name(row)}</span>
            </button>
          ) : null}
          <button type="button" className="link link--danger" disabled={isBusy} onClick={() => remove(row)}>
            Supprimer<span className="sr-only"> {rules.name(row)}</span>
          </button>
        </div>
      </li>
    );
  };

  const groups = rules.groups?.(rows, now.slice(0, 10)).filter((g) => g.rows.length) ?? [{ title: "", rows }];

  return (
    <>
      <header className="page__head">
        <h1>{rules.title}</h1>
        <p>{rules.intro}</p>
        <PageLink page={page} item={NEW} className="button">
          {rules.add}
        </PageLink>
      </header>
      {rows.length === 0 ? <p className="empty">{rules.empty}</p> : null}
      {rows.length
        ? groups.map((group) => (
            <section key={group.title}>
              {group.title ? <h2>{group.title}</h2> : <h2 className="sr-only">Liste</h2>}
              <ul className={picture ? "tiles" : "lines"}>{group.rows.map(line)}</ul>
            </section>
          ))
        : null}
      {isOpen ? (
        <Editor
          key={item}
          title={opened ? rules.name(opened) : rules.add}
          fields={rules.fields}
          english={rules.english}
          start={opened ? rules.toValues(opened) : rules.blank}
          file={fileRule}
          currentFile={opened && picture?.(opened)}
          isNew={!opened}
          onSave={save}
          onClose={() => openPage(page)}
        />
      ) : null}
    </>
  );
}
