"use client";

import Link from "next/link";
import { useParams } from "next/navigation";
import { Cloth } from "@/components/cloth/Cloth";
import { getDictionary, isLocale, localePath } from "@/lib/i18n";

export default function NotFound() {
  const { lang } = useParams<{ lang: string }>();
  const locale = isLocale(lang) ? lang : "fr";
  const { notFound: copy } = getDictionary(locale);

  return (
    <section className="lost" id="content" tabIndex={-1}>
      <Cloth motif="pin" id="lost" size={130} className="lost__cloth" />
      <div className="label lost__label">
        <h1>{copy.title}</h1>
        <p>{copy.text}</p>
        <Link className="button" href={localePath(locale)}>
          {copy.home}
        </Link>
      </div>
    </section>
  );
}
