import type { PartialDate, Text } from "./types";

export const PERSON = {
  familyName: "ASSOUN",
  givenNames: "Akomagni Kodjovi Rodrigue",
  email: "assounrodrigue5@gmail.com",
  linkedin: "https://www.linkedin.com/in/hordric/",
  github: "https://github.com/HordRicJr",
  msaProfile:
    "https://mvp.microsoft.com/fr-FR/studentambassadors/profile/75b4a989-90ea-4a16-8fce-0ccb4bbefe04",
  photoUrl: "/images/profile.jpg",
  cvPdf: { fr: "/cv/CV_ASSOUN_Rodrigue_FR.pdf", en: "/cv/CV_ASSOUN_Rodrigue_EN.pdf" },
  headline: {
    fr: "CEO d’IJEAF, technicien supérieur en génie logiciel, développeur backend et IA",
    en: "CEO of IJEAF, software engineering technician, backend and AI developer",
  },
  bio: {
    fr: "Je conçois des API, j’entraîne et j’intègre des modèles d’IA, et je crée des solutions avec Microsoft Power Platform et Azure. Le reste du temps, je fais grandir les communautés tech du Togo.",
    en: "I design APIs, train and integrate AI models, and build solutions with Microsoft Power Platform and Azure. The rest of the time, I help Togo’s tech communities grow.",
  },
  objectives: {
    fr: "Développement logiciel, intelligence artificielle et intégration de services numériques.",
    en: "Software development, artificial intelligence and the integration of digital services.",
  },
};

type Role = {
  org: string;
  role: Text;
  start: PartialDate;
  points: { fr: string[]; en: string[] };
};

export const EXPERIENCE: Role[] = [
  {
    org: "ANAC Togo",
    role: { fr: "Stagiaire en développement logiciel", en: "Software development intern" },
    start: "2026-10",
    points: {
      fr: [
        "Développement de solutions backend et web à l’Agence nationale de l’aviation civile.",
        "Conception et intégration de services et d’API.",
        "Travaux sur les systèmes numériques et les simulateurs de vol, à la direction DISQ.",
      ],
      en: [
        "Backend and web development at the National Civil Aviation Agency.",
        "Design and integration of services and APIs.",
        "Work on digital systems and flight simulators, in the DISQ department.",
      ],
    },
  },
  {
    org: "IJEAF",
    role: { fr: "CEO et fondateur", en: "CEO and founder" },
    start: "2025-02",
    points: {
      fr: [
        "Pilotage du produit, une plateforme Made in Africa pour les producteurs, artisans et PME.",
        "Priorisation, expérience utilisateur et coordination technique.",
        "Développement de l’application mobile en Flutter.",
      ],
      en: [
        "Leading the product, a Made in Africa platform for producers, artisans and small businesses.",
        "Prioritization, user experience and technical coordination.",
        "Developing the mobile app with Flutter.",
      ],
    },
  },
  {
    org: "Africa Power Platform",
    role: { fr: "Country Lead, Togo", en: "Country Lead, Togo" },
    start: "2026",
    points: {
      fr: [
        "Développement de la communauté Africa Power Platform au Togo.",
        "Promotion de Power Platform et de Copilot Studio, rencontres et sensibilisation au low-code.",
      ],
      en: [
        "Growing the Africa Power Platform community in Togo.",
        "Promoting Power Platform and Copilot Studio, meetups and low-code awareness.",
      ],
    },
  },
  {
    org: "Microsoft",
    role: { fr: "Microsoft Student Ambassador Senior", en: "Senior Microsoft Student Ambassador" },
    start: "2025",
    points: {
      fr: [
        "Lead de la communauté au Togo et à l’Université de Lomé.",
        "Ateliers, sessions de formation et accompagnement des étudiants dans leurs projets.",
      ],
      en: [
        "Community lead for Togo and for the University of Lomé.",
        "Workshops, training sessions and support for students in their projects.",
      ],
    },
  },
];

export const EDUCATION = {
  org: { fr: "École Nationale Polytechnique, Université de Lomé", en: "École Nationale Polytechnique, University of Lomé" },
  degree: { fr: "Licence professionnelle en génie logiciel", en: "Professional Bachelor’s Degree in Software Engineering" },
  start: "2023",
};

export const VOLUNTEERING: { role: Text; period: Text }[] = [
  {
    role: { fr: "Vice-président du Club Génie Informatique de l’ENP", en: "Vice-President, ENP Computer Engineering Club" },
    period: { fr: "2024 à 2026", en: "2024 to 2026" },
  },
  {
    role: { fr: "Bénévole GDG, Google Developer Groups", en: "GDG Volunteer, Google Developer Groups" },
    period: { fr: "2024 à 2026", en: "2024 to 2026" },
  },
  {
    role: { fr: "Bénévole CoTIA Togo", en: "CoTIA Togo Volunteer" },
    period: { fr: "depuis 2025", en: "since 2025" },
  },
  {
    role: { fr: "Ambassadeur du Miabe Hackathon", en: "Miabe Hackathon Ambassador" },
    period: { fr: "2024 à 2025", en: "2024 to 2025" },
  },
  {
    role: { fr: "Co-Lead du Tech Campus Club, Université de Lomé", en: "Co-Lead, Tech Campus Club, University of Lomé" },
    period: { fr: "2024 à 2025", en: "2024 to 2025" },
  },
];

export const AWARDS: { date: PartialDate; title: Text; detail: Text }[] = [
  {
    date: "2026",
    title: { fr: "Deuxième place au Crunch Time", en: "Second place, Crunch Time" },
    detail: {
      fr: "EPL/ENP. Détection et caractérisation des fibres de bananier par vision par ordinateur et mécanique.",
      en: "EPL/ENP. Detecting and characterizing banana fibers with computer vision and mechanics.",
    },
  },
  {
    date: "2026",
    title: { fr: "Prix AgroCyber", en: "AgroCyber Prize" },
    detail: {
      fr: "Togo IT Days. Suivi et traçabilité des données agricoles d’une coopérative, avec AgroShield.",
      en: "Togo IT Days. Monitoring and tracing a cooperative’s agricultural data, with AgroShield.",
    },
  },
  {
    date: "2026",
    title: { fr: "Finaliste du concours CECFD", en: "Finalist, CECFD competition" },
    detail: {
      fr: "ANAC Togo, avec le drone autonome GuardianAI.",
      en: "ANAC Togo, with the autonomous drone GuardianAI.",
    },
  },
  {
    date: "2025",
    title: { fr: "Prix du Pilote du Futur", en: "Pilot of the Future Award" },
    detail: {
      fr: "ANAC Togo. Première place à la simulation de vol du Symposium sur la sécurité aérienne.",
      en: "ANAC Togo. First place in the flight simulation at the Aviation Safety Symposium.",
    },
  },
  {
    date: "2025",
    title: { fr: "Finaliste du concours de sûreté aérienne", en: "Finalist, aviation security competition" },
    detail: { fr: "ANAC Togo.", en: "ANAC Togo." },
  },
  {
    date: "2022",
    title: { fr: "Premier prix de mathématiques", en: "First prize in mathematics" },
    detail: { fr: "Concours de Tchamba.", en: "Tchamba competition." },
  },
  {
    date: "2020-06",
    title: { fr: "Finaliste du concours de plaidoirie", en: "Finalist, advocacy competition" },
    detail: {
      fr: "Sokodé, sur la lutte contre les mutilations génitales féminines.",
      en: "Sokodé, on the fight against female genital mutilation.",
    },
  },
  {
    date: "2020",
    title: { fr: "Troisième prix de dessin", en: "Third prize in drawing" },
    detail: {
      fr: "Thème « Ne touche pas à ma paix », organisé par CACIT, PAFED et UNICEF.",
      en: "Theme “Don’t touch my peace”, organized by CACIT, PAFED and UNICEF.",
    },
  },
];

/** `matches` lists other project technologies that also prove the skill. */
type Skill = { name: string; matches?: string[] };

export const SKILLS: { title: Text; items: Skill[] }[] = [
  {
    title: { fr: "Développement logiciel", en: "Software development" },
    items: [
      { name: "Python", matches: ["FastAPI", "PyTorch"] },
      { name: "Java", matches: ["Spring Boot"] },
      { name: "TypeScript" },
      { name: "Spring Boot" },
      { name: "FastAPI" },
      { name: "Next.js" },
      { name: "React" },
      { name: "REST API", matches: ["FastAPI", "Swagger"] },
      { name: "Microservices" },
      { name: "Flutter" },
    ],
  },
  {
    title: { fr: "Intelligence artificielle", en: "Artificial intelligence" },
    items: [
      { name: "Machine Learning", matches: ["Deep Learning", "PyTorch"] },
      { name: "Deep Learning", matches: ["PyTorch"] },
      { name: "Computer Vision", matches: ["Object Detection"] },
      { name: "PyTorch" },
      { name: "YOLO" },
      { name: "CLIP" },
      { name: "Hugging Face" },
      { name: "Microsoft Foundry" },
    ],
  },
  {
    title: { fr: "Microsoft et automatisation", en: "Microsoft and automation" },
    items: [
      { name: "Power Apps" },
      { name: "Power Automate" },
      { name: "Power BI" },
      { name: "Copilot Studio" },
      { name: "AI Builder" },
      { name: "Azure", matches: ["Azure AI", "Microsoft Foundry"] },
      { name: "Microsoft Graph" },
      { name: "Entra ID" },
      { name: "OAuth 2.0" },
    ],
  },
  {
    title: { fr: "Bases de données et outils", en: "Databases and tools" },
    items: [
      { name: "PostgreSQL" },
      { name: "SQL Server" },
      { name: "Docker" },
      { name: "Git" },
      { name: "GitHub" },
      { name: "Swagger" },
      { name: "OpenAPI", matches: ["Swagger"] },
      { name: "Jira" },
      { name: "Trello" },
      { name: "GitHub Projects" },
    ],
  },
];

export const AI_TOOLS = ["ChatGPT", "Claude", "Cursor", "GitHub Copilot", "Microsoft Copilot", "DeepSeek"];
