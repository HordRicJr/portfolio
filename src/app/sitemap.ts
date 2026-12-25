import type { MetadataRoute } from "next";
import { LOCALES, localePath } from "@/lib/i18n";
import { loadSite } from "@/lib/site";
import { SITE_URL } from "@/lib/siteUrl";

export const revalidate = 3600;

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const { projects } = await loadSite();
  const paths = ["/", ...projects.map(({ slug }) => `/projects/${slug}`)];
  return paths.flatMap((path) =>
    LOCALES.map((locale) => ({
      url: SITE_URL + localePath(locale, path),
      alternates: {
        languages: Object.fromEntries(LOCALES.map((l) => [l, SITE_URL + localePath(l, path)])),
      },
    }))
  );
}
