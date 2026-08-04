"use client";

import { useMemo, useState } from "react";
import { SiteHeader } from "@/components/SiteHeader";
import { ThemeProvider } from "@/components/ThemeProvider";
import { FlightChrome } from "@/components/FlightChrome";
import { AfricaWatermarks } from "@/components/AfricaWatermarks";
import { AmbitionFlightPlan } from "@/components/AmbitionFlightPlan";
import { AmbitionPillarProvider } from "@/components/AmbitionPillarProvider";
import { StairSection } from "@/components/stair/StairSection";
import { InvertedLenisProvider } from "@/components/stair/InvertedLenisProvider";
import { ChapterTakeoff } from "@/components/chapters/ChapterTakeoff";
import { ChapterProjects, type ProjectCard } from "@/components/chapters/ChapterProjects";
import { ChapterArt } from "@/components/chapters/ChapterArt";
import { SkillsSection } from "@/components/SkillsSection";
import { LeadershipSection } from "@/components/LeadershipSection";
import { ContactSection } from "@/components/ContactSection";
import { CvSection } from "@/components/CvSection";
import {
  CertificationsSection,
  type CertificationItem,
} from "@/components/CertificationsSection";
import {
  MomentsSection,
  type MomentItem,
} from "@/components/MomentsSection";
import { EventsSection, type EventItem } from "@/components/EventsSection";
import { BookingSection } from "@/components/BookingSection";
import { getDictionary, type Locale } from "@/lib/i18n";

type Profile = {
  fullName: string;
  headlineFr: string;
  headlineEn: string;
  bioFr: string;
  bioEn: string;
  objectivesFr: string;
  objectivesEn: string;
  email: string;
  linkedin: string | null;
  github: string | null;
  msaProfile: string | null;
  msaTitle: string | null;
  photoUrl: string | null;
  cvPdfUrl?: string | null;
  cvPdfUrlFr?: string | null;
  cvPdfUrlEn?: string | null;
};

type Props = {
  profile: Profile;
  projects: ProjectCard[];
  events: EventItem[];
  certifications: CertificationItem[];
  moments: MomentItem[];
  initialLocale?: Locale;
};

export function PortfolioExperience({
  profile,
  projects,
  events,
  certifications,
  moments,
  initialLocale = "fr",
}: Props) {
  const [locale, setLocale] = useState<Locale>(initialLocale);
  const dict = useMemo(() => getDictionary(locale), [locale]);

  const africa = projects.filter((p) => p.chapter === "africa");
  const aviation = projects.filter((p) => p.chapter === "aviation");
  const tech = projects.filter((p) => p.chapter === "tech" || p.featured);

  return (
    <ThemeProvider>
      <InvertedLenisProvider>
        <AmbitionPillarProvider>
          <div className="relative min-h-screen text-[var(--ink)]">
            <FlightChrome dict={dict} sectionCount={12} />
            <AfricaWatermarks />
            <AmbitionFlightPlan dict={dict} />
            <SiteHeader
              locale={locale}
              dict={dict}
              onToggleLocale={() =>
                setLocale((l) => (l === "fr" ? "en" : "fr"))
              }
            />

            {/* One page after another: takeoff at bottom → summit at top.
                Symmetric horizontal inset clears the fixed altimeter AND keeps
                every tread optically centered in the viewport (same as header). */}
            <main className="relative z-10 flex w-full max-w-[100vw] flex-col-reverse overflow-x-clip px-3 sm:px-28 md:px-32 lg:px-36">
              <StairSection
                id="takeoff"
                stepIndex={0}
                wide
                allowOverflow
              >
                <ChapterTakeoff
                  dict={dict}
                  locale={locale}
                  profile={profile}
                  embedded
                />
              </StairSection>

              <StairSection id="skills" stepIndex={1}>
                <SkillsSection dict={dict} embedded />
              </StairSection>

              <StairSection id="leadership" stepIndex={2}>
                <LeadershipSection dict={dict} embedded />
              </StairSection>

              <StairSection id="africa" stepIndex={3}>
                <ChapterProjects
                  id="africa-inner"
                  label={dict.chapters.africa.label}
                  title={dict.chapters.africa.title}
                  subtitle={dict.chapters.africa.subtitle}
                  projects={africa}
                  locale={locale}
                  dict={dict}
                  embedded
                />
              </StairSection>

              <StairSection id="aviation" stepIndex={4}>
                <ChapterProjects
                  id="aviation-inner"
                  label={dict.chapters.aviation.label}
                  title={dict.chapters.aviation.title}
                  subtitle={dict.chapters.aviation.subtitle}
                  projects={aviation}
                  locale={locale}
                  dict={dict}
                  embedded
                />
              </StairSection>

              <StairSection id="art" stepIndex={5}>
                <ChapterArt dict={dict} embedded />
              </StairSection>

              <StairSection id="projects" stepIndex={6}>
                <ChapterProjects
                  id="projects-inner"
                  label={dict.chapters.tech.label}
                  title={dict.chapters.tech.title}
                  subtitle={dict.chapters.tech.subtitle}
                  projects={tech}
                  locale={locale}
                  dict={dict}
                  embedded
                />
              </StairSection>

              <StairSection id="events" stepIndex={7}>
                <EventsSection
                  dict={dict}
                  locale={locale}
                  events={events}
                  embedded
                />
              </StairSection>

              <StairSection id="moments" stepIndex={8} wide>
                <MomentsSection
                  dict={dict}
                  locale={locale}
                  moments={moments}
                  embedded
                />
              </StairSection>

              <StairSection id="certifications" stepIndex={9} wide>
                <CertificationsSection
                  dict={dict}
                  locale={locale}
                  certifications={certifications}
                  embedded
                />
              </StairSection>

              <StairSection id="booking" stepIndex={10} wide>
                <div className="space-y-10">
                  <CvSection
                    dict={dict}
                    cvPdfUrl={profile.cvPdfUrl}
                    cvPdfUrlFr={profile.cvPdfUrlFr}
                    cvPdfUrlEn={profile.cvPdfUrlEn}
                    embedded
                  />
                  <BookingSection
                    dict={dict}
                    locale={locale}
                    contactEmail={profile.email}
                    embedded
                  />
                </div>
              </StairSection>

              <StairSection id="contact" stepIndex={11}>
                <ContactSection
                  dict={dict}
                  locale={locale}
                  profile={profile}
                  embedded
                />
              </StairSection>
            </main>
          </div>
        </AmbitionPillarProvider>
      </InvertedLenisProvider>
    </ThemeProvider>
  );
}
