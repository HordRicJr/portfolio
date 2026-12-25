import Image from "next/image";
import Link from "next/link";
import { PERSON } from "@/content/profile";
import type { Dictionary, Locale } from "@/lib/i18n";
import type { SiteData } from "@/lib/site";
import { HeroCloth } from "./HeroCloth";
import { Selvedge } from "./Selvedge";

type Props = { locale: Locale; dict: Dictionary; profile: SiteData["profile"] };

export function Hero({ locale, dict, profile }: Props) {
  const { hero } = dict;
  return (
    <section className="hero" id="content" tabIndex={-1}>
      <HeroCloth />
      <div className="wrap hero__inner">
        <div className="label hero__label">
          <h1>
            <span className="hero__family">{PERSON.familyName}</span>{" "}
            <span className="hero__given">{PERSON.givenNames}</span>
          </h1>
          <p className="hero__role">{profile.headline[locale]}</p>
          <p className="hero__bio">{profile.bio[locale]}</p>
          <div className="actions">
            <Link className="button" href="#projects">
              {hero.ctaProjects}
            </Link>
            <Link className="button button--line" href="#booking">
              {hero.ctaBook}
            </Link>
            <a className="link" href={profile.cvPdf[locale]} download>
              {hero.ctaCv}
            </a>
          </div>
        </div>
        <div className="hero__side">
          <figure className="label hero__photo">
            <Image
              src={profile.photoUrl}
              alt={hero.photoAlt}
              width={640}
              height={640}
              priority
              sizes="(max-width: 760px) 34vw, 300px"
            />
            <figcaption>{hero.photoCaption}</figcaption>
          </figure>
          <Link className="label hero__yours" href="#cloth">
            {hero.ctaCloth}
          </Link>
        </div>
      </div>
      <Selvedge text={hero.selvedge} />
    </section>
  );
}
