import type { EventContent } from "./types";

/** Events organized, led or spoken at. Same lifecycle as PROJECTS. */
export const EVENTS: EventContent[] = [
  {
    slug: "power-platform-meetup-1",
    title: { fr: "Power Platform Meetup #1", en: "Power Platform Meetup #1" },
    desc: {
      fr: "Organisation en tant que Country Lead et présentation sur Copilot Studio et les agents IA. 61 inscrits, 16 participants.",
      en: "Organized as Country Lead, with a talk on Copilot Studio and AI agents. 61 registrations, 16 attendees.",
    },
    location: "En ligne",
    startsAt: "2026-11",
  },
  {
    slug: "club-gi-enp-ateliers-2026",
    title: { fr: "Club Génie Informatique ENP", en: "ENP Computer Engineering Club" },
    desc: {
      fr: "Animation de deux ateliers pratiques : Git et GitHub, puis LinkedIn et opportunités.",
      en: "Led two hands-on workshops: Git and GitHub, then LinkedIn and opportunities.",
    },
    location: "École Nationale Polytechnique, Lomé",
    startsAt: "2026-11",
  },
  {
    slug: "github-dev-days-lome",
    title: { fr: "GitHub Dev Days Lomé", en: "GitHub Dev Days Lomé" },
    desc: {
      fr: "Organisation avec MSA Togo : session GitHub Copilot, workshops et hackathon. Événement complet.",
      en: "Organized with MSA Togo: GitHub Copilot session, workshops and hackathon. Fully booked.",
    },
    location: "Institut Polytechnique DEFITECH, Lomé",
    startsAt: "2026-10",
  },
  {
    slug: "local-ou-cloud",
    title: { fr: "Local ou Cloud ?", en: "Local or Cloud?" },
    desc: {
      fr: "Présentation sur l’IA locale et Microsoft Foundry.",
      en: "Talk on local AI and Microsoft Foundry.",
    },
    location: "Microsoft Teams",
    startsAt: "2026-10",
  },
  {
    slug: "cycle-sessions-msa-togo",
    title: { fr: "Cycle de sessions en ligne MSA Togo", en: "MSA Togo online session series" },
    desc: {
      fr: "Coordination de sessions animées par des intervenants invités : cybersécurité, data visualisation avec Python, Azure Machine Learning, Microsoft Fabric.",
      en: "Coordinated sessions led by guest speakers: cybersecurity, data visualization with Python, Azure Machine Learning, Microsoft Fabric.",
    },
    location: "En ligne",
    startsAt: "2026-08",
    endsAt: "2026-11",
  },
  {
    slug: "tout-savoir-msa",
    title: {
      fr: "Tout savoir sur Microsoft Student Ambassadors",
      en: "All about Microsoft Student Ambassadors",
    },
    desc: {
      fr: "Présentation du programme MSA et des programmes Microsoft.",
      en: "Presented the MSA program and other Microsoft programs.",
    },
    location: "En ligne",
    startsAt: "2026-08",
  },
  {
    slug: "africa-power-platform-2026",
    title: { fr: "Africa Power Platform 2026", en: "Africa Power Platform 2026" },
    desc: {
      fr: "Speaker, deux sessions : Microsoft Foundry et le programme Microsoft Student Ambassadors.",
      en: "Speaker, two sessions: Microsoft Foundry and the Microsoft Student Ambassadors program.",
    },
    location: "Épitech Bénin, Cotonou",
    startsAt: "2026-06-20",
    endsAt: "2026-06-21",
  },
  {
    slug: "stand-cafac-awaya-2026",
    title: {
      fr: "Convention et Exposition africaines du transport aérien",
      en: "African Air Transport Convention and Exhibition",
    },
    desc: {
      fr: "Animation du stand CAFAC et AWAYA pendant la première édition.",
      en: "Hosted the CAFAC and AWAYA booth at the first edition.",
    },
    location: "Hôtel 2 Février, Lomé",
    startsAt: "2026-06-15",
    endsAt: "2026-06-19",
  },
  {
    slug: "mug-gabon-devenir-msa-youtube",
    title: { fr: "Live MUG Gabon", en: "MUG Gabon Live" },
    desc: {
      fr: "Session sur le parcours pour devenir Microsoft Student Ambassador.",
      en: "Session on the path to becoming a Microsoft Student Ambassador.",
    },
    location: "YouTube",
    startsAt: "2026-06-11",
  },
  {
    slug: "microsoft-build-lome-2026",
    title: { fr: "Microsoft Build Lomé 2026", en: "Microsoft Build Lomé 2026" },
    desc: {
      fr: "Coordination de l’événement et animation d’une session sur Microsoft Foundry et GitHub Copilot.",
      en: "Coordinated the event and led a session on Microsoft Foundry and GitHub Copilot.",
    },
    location: "Open The Box, Lomé",
    startsAt: "2026-06-06",
    url: "https://developer.microsoft.com/fr-fr/reactor/events/27113/",
  },
  {
    slug: "build-lome-africaculture",
    title: {
      fr: "Build Lomé, ateliers AfricaCulture et Video Compliance",
      en: "Build Lomé, AfricaCulture and Video Compliance workshops",
    },
    desc: {
      fr: "Deux ateliers pratiques autour de projets IA concrets.",
      en: "Two hands-on workshops built around real AI projects.",
    },
    location: "Open The Box, Lomé",
    startsAt: "2026-06-06",
  },
  {
    slug: "atelier-azure-ai-esgis",
    title: { fr: "Atelier « Déployer l’IA sur Azure »", en: "“Deploying AI on Azure” workshop" },
    desc: {
      fr: "Atelier pratique avec le Tech Campus Club ESGIS.",
      en: "Hands-on workshop with the ESGIS Tech Campus Club.",
    },
    location: "ESGIS Togo, Lomé",
    startsAt: "2026-06-05",
  },
  {
    slug: "tournoi-msa-ul-club-gi-epl",
    title: { fr: "Tournoi de développement", en: "Development tournament" },
    desc: {
      fr: "Organisé par MSA UL et le Club Génie Informatique.",
      en: "Organized by MSA UL and the Computer Engineering Club.",
    },
    location: "École Polytechnique de Lomé",
    startsAt: "2026-03-20",
  },
  {
    slug: "msa-azure-intro-defitech",
    title: {
      fr: "Communauté MSA Togo et introduction à Azure",
      en: "MSA Togo community and introduction to Azure",
    },
    desc: {
      fr: "Présentation de la communauté et premiers pas sur Azure.",
      en: "Introduced the community and first steps on Azure.",
    },
    location: "Institut Polytechnique DEFITECH, Lomé",
    startsAt: "2026-01-17",
  },
  {
    slug: "formation-rentree-msa-ul",
    title: { fr: "Formation de rentrée du Club MSA UL", en: "MSA UL Club back-to-school training" },
    desc: {
      fr: "Lancement de l’année pour les membres du club.",
      en: "Kicked off the year for club members.",
    },
    location: "École Polytechnique de Lomé",
    startsAt: "2025-12",
  },
  {
    slug: "pycon-togo-2025",
    title: { fr: "PyCon Togo 2025", en: "PyCon Togo 2025" },
    desc: { fr: "Bénévole, équipe logistique.", en: "Volunteer, logistics team." },
    location: "Togo",
    startsAt: "2025",
  },
];

/** Older rows that are awards, now shown with the awards instead. */
export const RETIRED_EVENT_SLUGS = ["symposium-aviation-2025", "crunch-time-epl-2026"];
