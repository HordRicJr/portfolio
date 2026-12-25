import type { Metadata, Viewport } from "next";
import { B612_Mono, Ojuju, Radio_Canada } from "next/font/google";
import { notFound } from "next/navigation";
import { Footer } from "@/components/site/Footer";
import { Header } from "@/components/site/Header";
import { LOCALES, getDictionary, isLocale } from "@/lib/i18n";
import { SITE_URL } from "@/lib/siteUrl";
import "./site.css";

// Only these letters are preloaded. The rarer ones, like the "ɔ" of Cɔna, come on demand.
const display = Ojuju({ subsets: ["latin"], variable: "--font-display" });
const sans = Radio_Canada({ subsets: ["latin"], variable: "--font-sans" });
/** Drawn for the cockpit screens of Airbus. Only the boarding pass uses it, so it loads on demand. */
const print = B612_Mono({ subsets: ["latin"], weight: "700", variable: "--font-print", preload: false });

type Props = { children: React.ReactNode; params: Promise<{ lang: string }> };

export const revalidate = 300;

export function generateStaticParams() {
  return LOCALES.map((lang) => ({ lang }));
}

export const viewport: Viewport = { themeColor: "#c0371b", colorScheme: "light" };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { lang } = await params;
  if (!isLocale(lang)) return {};
  const { meta } = getDictionary(lang);
  return {
    metadataBase: new URL(SITE_URL),
    title: { default: meta.title, template: "%s | ASSOUN Rodrigue" },
    description: meta.description,
    applicationName: "ASSOUN",
    icons: {
      icon: [
        { url: "/favicon-16.png", sizes: "16x16", type: "image/png" },
        { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
        { url: "/icon.png", sizes: "512x512", type: "image/png" },
      ],
      apple: [{ url: "/apple-icon.png", sizes: "180x180", type: "image/png" }],
    },
  };
}

export default async function SiteLayout({ children, params }: Props) {
  const { lang } = await params;
  if (!isLocale(lang)) notFound();
  const dict = getDictionary(lang);

  return (
    <html lang={lang}>
      <body className={`${display.variable} ${sans.variable} ${print.variable}`}>
        <a className="skip" href="#content">
          {dict.nav.skip}
        </a>
        <Header locale={lang} nav={dict.nav} />
        <main>{children}</main>
        <Footer dict={dict} />
      </body>
    </html>
  );
}
