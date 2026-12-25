"use client";

import { useState, type FormEvent } from "react";
import { PERSON } from "@/content/profile";
import { MAX_UPLOAD, type Values } from "@/lib/adminForm";
import type { profile } from "@/lib/db/schema";
import { useAdmin } from "./context";
import { Fields, FileField, type Field } from "./Fields";

export type ProfileRow = typeof profile.$inferSelect;

const TEXTS = (language: "Fr" | "En"): Field[] => [
  { name: `headline${language}`, label: "Titre", kind: "area", required: true },
  { name: `bio${language}`, label: "Présentation", kind: "area", required: true },
];
const LINKS: Field[] = [
  { name: "email", label: "E-mail affiché sur le site", kind: "email", required: true },
  { name: "linkedin", label: "LinkedIn", kind: "url" },
  { name: "github", label: "GitHub", kind: "url" },
  { name: "msaProfile", label: "Profil Microsoft Student Ambassador", kind: "url" },
];

export function Presentation({ row }: { row: ProfileRow }) {
  const { send, isBusy } = useAdmin();
  const start: Values = {
    headlineFr: row.headlineFr,
    headlineEn: row.headlineEn,
    bioFr: row.bioFr,
    bioEn: row.bioEn,
    email: row.email,
    linkedin: row.linkedin || PERSON.linkedin,
    github: row.github || PERSON.github,
    msaProfile: row.msaProfile || PERSON.msaProfile,
  };
  const [values, setValues] = useState(start);
  const isChanged = Object.keys(values).some((name) => values[name] !== start[name]);
  const change = (name: string, value: string | boolean) => setValues((v) => ({ ...v, [name]: value }));
  const submit = (event: FormEvent) => {
    event.preventDefault();
    void send({ path: "/api/profile", method: "PATCH", body: values }, "Présentation enregistrée. Le site est à jour.");
  };

  return (
    <>
      <header className="page__head">
        <h1>Présentation</h1>
        <p>Le texte d’accueil du site et vos liens de contact.</p>
      </header>
      <form className="presentation" onSubmit={submit}>
        <div className="languages">
          <section>
            <h2>Français</h2>
            <Fields fields={TEXTS("Fr")} values={values} onChange={change} />
          </section>
          <section>
            <h2>Anglais</h2>
            <Fields fields={TEXTS("En")} values={values} onChange={change} />
          </section>
        </div>
        <section>
          <h2>Contacts</h2>
          <Fields fields={LINKS} values={values} onChange={change} />
        </section>
        <div className="actions">
          <button type="submit" className="button" disabled={isBusy || !isChanged}>
            Enregistrer
          </button>
          {isChanged ? <p>Des changements ne sont pas encore enregistrés.</p> : null}
        </div>
      </form>
    </>
  );
}

const CVS = [
  { lang: "fr", title: "CV français" },
  { lang: "en", title: "CV anglais" },
] as const;

export function Resume({ row }: { row: ProfileRow }) {
  const { send, isBusy, tell } = useAdmin();
  const online = { fr: row.cvPdfUrlFr || row.cvPdfUrl || PERSON.cvPdf.fr, en: row.cvPdfUrlEn || PERSON.cvPdf.en };
  const publish = (lang: "fr" | "en", file: File) => {
    if (file.type !== "application/pdf") return tell("Choisissez un fichier PDF.", true);
    if (file.size > MAX_UPLOAD) return tell("Ce PDF est trop lourd : 4 Mo au plus.", true);
    const body = new FormData();
    body.append("file", file);
    body.append("lang", lang);
    void send({ path: "/api/cv/upload", method: "POST", body }, "CV remplacé sur le site.");
  };

  return (
    <>
      <header className="page__head">
        <h1>CV</h1>
        <p>Le fichier choisi remplace aussitôt celui du site.</p>
      </header>
      <div className="languages">
        {CVS.map(({ lang, title }) => (
          <section key={lang}>
            <h2>{title}</h2>
            <FileField
              label="Remplacer le PDF, ou le glisser ici"
              hint="4 Mo au plus."
              accept="application/pdf"
              file={null}
              disabled={isBusy}
              onFile={(file) => publish(lang, file)}
            />
            <a className="link" href={online[lang]} target="_blank" rel="noreferrer">
              Voir le {title} en ligne
            </a>
          </section>
        ))}
      </div>
    </>
  );
}
