import type { Metadata } from "next";
import { B612_Mono, Ojuju, Radio_Canada } from "next/font/google";
import "./admin.css";

const display = Ojuju({ subsets: ["latin", "latin-ext"], variable: "--font-display" });
const sans = Radio_Canada({ subsets: ["latin", "latin-ext"], variable: "--font-sans" });
/** For the coupons, as on the boarding pass. */
const print = B612_Mono({ subsets: ["latin"], weight: "700", variable: "--font-print", preload: false });

export const metadata: Metadata = {
  title: "Admin ASSOUN",
  robots: { index: false, follow: false },
};

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="fr">
      <body className={`${display.variable} ${sans.variable} ${print.variable}`}>{children}</body>
    </html>
  );
}
