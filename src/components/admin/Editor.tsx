"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { MAX_UPLOAD, shrinkImage, withEnglish, type Values } from "@/lib/adminForm";
import { useAdmin } from "./context";
import { Fields, FileField, type Field, type FilePreview } from "./Fields";

export type FileRule = { name: "file"; label: string; hint: string; accept: string };

type Props = {
  title: string;
  fields: Field[];
  english: Field[];
  start: Values;
  file?: FileRule;
  currentFile?: FilePreview | null;
  isNew: boolean;
  onSave: (values: Values, file: File | null) => Promise<boolean>;
  onClose: () => void;
};

/** One form for everything: French first, English folded below, then the file. */
export function Editor({ title, fields, english, start, file: rule, currentFile, isNew, onSave, onClose }: Props) {
  const { isBusy, tell, error } = useAdmin();
  const dialog = useRef<HTMLDialogElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  const [values, setValues] = useState(start);
  const [file, setFile] = useState<File | null>(null);
  const isChanged = file !== null || Object.keys(values).some((name) => values[name] !== start[name]);

  useEffect(() => {
    const box = dialog.current;
    box?.showModal();
    heading.current?.focus();
    tell("");
    return () => box?.close();
  }, [tell]);

  const change = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));
  const close = () => {
    if (!isChanged || window.confirm("Fermer sans enregistrer vos changements ?")) onClose();
  };

  const pick = async (picked: File) => {
    try {
      const ready = await shrinkImage(picked);
      if (ready.size <= MAX_UPLOAD) {
        tell("");
        return setFile(ready);
      }
      tell("Ce fichier est trop lourd : 4 Mo au plus.", true);
    } catch {
      tell("Cette image ne s’ouvre pas. Essayez en JPG ou en PNG.", true);
    }
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (await onSave(withEnglish(values), file)) onClose();
  };

  return (
    <dialog
      ref={dialog}
      className="editor"
      aria-labelledby="editor-title"
      onCancel={(event) => {
        event.preventDefault();
        close();
      }}
    >
      <form onSubmit={(e) => void submit(e)}>
        <h2 id="editor-title" ref={heading} tabIndex={-1}>{title}</h2>
        {rule ? (
          <FileField {...rule} file={file} onFile={(f) => void pick(f)} current={currentFile} required={isNew} />
        ) : null}
        <Fields fields={fields} values={values} onChange={change} />
        {english.length ? (
          <details className="editor__english" open={!isNew}>
            <summary>Version anglaise</summary>
            <p>Facultatif : si un champ reste vide, le site anglais affiche le texte français.</p>
            <Fields fields={english} values={values} onChange={change} />
          </details>
        ) : null}
        {error ? (
          <p className="editor__error" role="alert">
            {error}
          </p>
        ) : null}
        <div className="editor__bar">
          <button type="submit" className="button" disabled={isBusy}>
            {isBusy ? "Enregistrement…" : isNew ? "Publier" : "Enregistrer"}
          </button>
          <button type="button" className="button button--line" onClick={close}>
            Annuler
          </button>
        </div>
      </form>
    </dialog>
  );
}
