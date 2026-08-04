import fr from "@/messages/fr.json";
import en from "@/messages/en.json";

export type Locale = "fr" | "en";
export type Dictionary = typeof fr;

const dictionaries: Record<Locale, Dictionary> = { fr, en };

export function getDictionary(locale: Locale): Dictionary {
  return dictionaries[locale] ?? dictionaries.fr;
}

export function isLocale(value: string | undefined | null): value is Locale {
  return value === "fr" || value === "en";
}
