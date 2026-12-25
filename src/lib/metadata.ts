import type { Metadata } from "next";
import { getDictionary, localePath, type Locale } from "@/lib/i18n";

/** Canonical, hreflang and social card for one page in one language. */
export function pageMetadata(
  locale: Locale,
  path: string,
  { title, description }: { title?: string; description: string }
): Metadata {
  const { meta } = getDictionary(locale);
  const url = localePath(locale, path);
  const image = { url: `/og-${locale}.png`, width: 1200, height: 630, alt: meta.title };
  return {
    ...(title ? { title } : {}),
    description,
    alternates: {
      canonical: url,
      languages: {
        fr: localePath("fr", path),
        en: localePath("en", path),
        "x-default": localePath("fr", path),
      },
    },
    openGraph: {
      type: "website",
      siteName: "ASSOUN Akomagni Kodjovi Rodrigue",
      locale: locale === "fr" ? "fr_FR" : "en_GB",
      title: title ?? meta.title,
      description,
      url,
      images: [image],
    },
    twitter: { card: "summary_large_image", title: title ?? meta.title, description, images: [image.url] },
  };
}
