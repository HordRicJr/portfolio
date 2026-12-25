import type { Dictionary, Locale } from "@/lib/i18n";
import type { SiteData } from "@/lib/site";
import { BookingForm } from "./BookingForm";

type Props = { locale: Locale; dict: Dictionary; profile: SiteData["profile"] };

export function Contact({ locale, dict, profile }: Props) {
  const { contact } = dict;
  const links = [
    { label: contact.email, href: `mailto:${profile.email}`, text: profile.email },
    { label: contact.linkedin, href: profile.linkedin, text: "in/hordric" },
    { label: contact.github, href: profile.github, text: "HordRicJr" },
    { label: contact.msa, href: profile.msaProfile, text: "mvp.microsoft.com" },
  ];

  return (
    <section className="section wrap contact" id="contact" aria-labelledby="contact-title">
      <div>
        <h2 id="contact-title">{contact.title}</h2>
        <p className="lead">{contact.intro}</p>
        <dl className="contact__links">
          {links.map(({ label, href, text }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>
                <a className="link" href={href}>
                  {text}
                </a>
              </dd>
            </div>
          ))}
          <div>
            <dt>CV ({contact.pdf})</dt>
            <dd className="contact__cv">
              <a className="link" href={profile.cvPdf.fr} hrefLang="fr" target="_blank" rel="noopener">
                {contact.cvFr}
              </a>
              <a className="link" href={profile.cvPdf.en} hrefLang="en" target="_blank" rel="noopener">
                {contact.cvEn}
              </a>
            </dd>
          </div>
        </dl>
      </div>
      <BookingForm locale={locale} copy={dict.booking} email={profile.email} />
    </section>
  );
}
