"use client";

import Image from "next/image";
import { useEffect, useMemo, useState, type DragEvent } from "react";
import { isImageFile, isPdfFile } from "@/lib/certMedia";
import { PdfPages } from "@/components/PdfPages";
import { joinDate, splitDate, type DateParts, type Values } from "@/lib/adminForm";

export type Field = {
  name: string;
  label: string;
  hint?: string;
  required?: boolean;
  /** Takes the whole width of the form. */
  wide?: boolean;
} & (
  | { kind: "text" | "url" | "email" | "area" | "date" | "check" }
  | { kind: "choice"; options: Record<string, string> }
);

const MONTHS = Array.from({ length: 12 }, (_, i) =>
  new Date(Date.UTC(2026, i, 1)).toLocaleDateString("fr-FR", { month: "long", timeZone: "UTC" }),
);
const two = (n: number) => String(n).padStart(2, "0");

/** Day and month can stay empty: the site then shows only what is known. */
function DateField({ field, value, onChange }: { field: Field; value: string; onChange: (value: string) => void }) {
  const [parts, setParts] = useState(() => splitDate(value));
  const change = (changes: Partial<DateParts>) => {
    const next = { ...parts, ...changes };
    if (!next.month) next.day = "";
    setParts(next);
    onChange(joinDate(next));
  };
  return (
    <fieldset className="field field--date">
      <legend>{field.label}</legend>
      <div>
        <select aria-label="Jour" value={parts.day} disabled={!parts.month} onChange={(e) => change({ day: e.target.value })}>
          <option value="">Jour</option>
          {Array.from({ length: 31 }, (_, i) => (
            <option key={i} value={two(i + 1)}>
              {i + 1}
            </option>
          ))}
        </select>
        <select aria-label="Mois" value={parts.month} onChange={(e) => change({ month: e.target.value })}>
          <option value="">Mois</option>
          {MONTHS.map((month, i) => (
            <option key={month} value={two(i + 1)}>
              {month}
            </option>
          ))}
        </select>
        <input
          aria-label="Année"
          placeholder="Année"
          inputMode="numeric"
          pattern="(19|20)\d\d"
          title="Une année sur quatre chiffres"
          required={field.required || Boolean(parts.month)}
          value={parts.year}
          onChange={(e) => change({ year: e.target.value.trim() })}
        />
      </div>
      {field.hint ? <small>{field.hint}</small> : null}
    </fieldset>
  );
}

type FieldsProps = { fields: Field[]; values: Values; onChange: (name: string, value: string | boolean) => void };

export function Fields({ fields, values, onChange }: FieldsProps) {
  return (
    <div className="fields">
      {fields.map((field) => {
        const { name, label, hint, required, wide } = field;
        const value = values[name];
        const text = typeof value === "string" ? value : "";
        if (field.kind === "check") {
          return (
            <label key={name} className="field field--check field--wide">
              <input type="checkbox" checked={value === true} onChange={(e) => onChange(name, e.target.checked)} />
              {label}
            </label>
          );
        }
        if (field.kind === "date") {
          return <DateField key={name} field={field} value={text} onChange={(date) => onChange(name, date)} />;
        }
        const shared = {
          name,
          required,
          value: text,
          onChange: (e: { target: { value: string } }) => onChange(name, e.target.value),
        };
        return (
          <label key={name} className={`field ${wide || field.kind === "area" ? "field--wide" : ""}`}>
            <span>{label}</span>
            {field.kind === "area" ? (
              <textarea rows={Math.min(12, Math.max(3, Math.ceil(text.length / 60) + text.split("\n").length - 1))} {...shared} />
            ) : field.kind === "choice" ? (
              <select {...shared}>
                {/* A value that is no longer offered must not be lost when saving. */}
                {text && !(text in field.options) ? <option value={text}>{text}</option> : null}
                {Object.entries(field.options).map(([key, option]) => (
                  <option key={key} value={key}>
                    {option}
                  </option>
                ))}
              </select>
            ) : (
              <input type={field.kind} {...shared} />
            )}
            {hint ? <small>{hint}</small> : null}
          </label>
        );
      })}
    </div>
  );
}

export type FilePreview = { src: string; isImage: boolean };

type FileProps = {
  label: string;
  hint: string;
  accept: string;
  file: File | null;
  onFile: (file: File) => void;
  /** The file already online. */
  current?: FilePreview | null;
  required?: boolean;
  disabled?: boolean;
};

const canPreview = (file: File) => isImageFile(file) || isPdfFile(file);

/** Click or drop. Shows the image or the PDF that will be sent. */
export function FileField({ label, hint, accept, file, onFile, current, required, disabled }: FileProps) {
  const [isOver, setIsOver] = useState(false);
  const chosen = useMemo(() => (file && canPreview(file) ? URL.createObjectURL(file) : null), [file]);
  useEffect(() => () => void (chosen && URL.revokeObjectURL(chosen)), [chosen]);
  const preview = file ? chosen && { src: chosen, isImage: isImageFile(file) } : current;

  const onDrop = (event: DragEvent) => {
    event.preventDefault();
    setIsOver(false);
    const dropped = event.dataTransfer.files[0];
    if (dropped && !disabled) onFile(dropped);
  };

  return (
    <label
      className={`drop ${isOver ? "drop--over" : ""}`}
      onDragOver={(e) => {
        e.preventDefault();
        setIsOver(true);
      }}
      onDragLeave={() => setIsOver(false)}
      onDrop={onDrop}
    >
      <input
        className="sr-only"
        type="file"
        accept={accept}
        required={required && !file}
        disabled={disabled}
        onChange={(e) => {
          const picked = e.target.files?.[0];
          if (picked) onFile(picked);
        }}
      />
      {preview ? (
        <span className="drop__picture">
          {preview.isImage ? (
            <Image src={preview.src} alt="" fill unoptimized />
          ) : (
            <PdfPages key={preview.src} src={preview.src} firstOnly />
          )}
        </span>
      ) : null}
      <span className="drop__text">
        <strong>{file ? file.name : label}</strong>
        <small>{hint}</small>
      </span>
    </label>
  );
}
