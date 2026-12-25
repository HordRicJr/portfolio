import Link from "next/link";
import type { Dictionary } from "@/lib/i18n";
import { Selvedge } from "./Selvedge";

export function Footer({ dict }: { dict: Dictionary }) {
  return (
    <footer className="footer">
      <div className="wrap footer__inner">
        <p>
          <strong>ASSOUN Akomagni Kodjovi Rodrigue</strong> {dict.footer.text}
        </p>
        <Link className="link" href="#content">
          {dict.footer.top}
        </Link>
      </div>
      <Selvedge text={dict.hero.selvedge} />
    </footer>
  );
}
