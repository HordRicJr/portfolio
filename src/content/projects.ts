import type { ProjectContent } from "./types";

/**
 * Projects, in display order. `npm run db:sync` copies them to the database,
 * where the admin can edit them. The site also falls back on this list when
 * the database cannot be reached.
 */
export const PROJECTS: ProjectContent[] = [
  {
    slug: "guardianai",
    title: "GuardianAI",
    motif: "eye",
    motifNote: {
      fr: "L’œil qui veille, avec un rotor pour iris.",
      en: "The eye that keeps watch, with a rotor for an iris.",
    },
    domains: ["ai", "aviation"],
    start: "2026-07",
    end: "now",
    short: {
      fr: "Un drone autonome qui surveille les aéroports et les zones sensibles.",
      en: "An autonomous drone that watches over airports and sensitive areas.",
    },
    points: {
      fr: [
        "Participation au développement d’un drone autonome de surveillance pour les zones aéroportuaires et sensibles.",
        "Intégration de modèles de vision par ordinateur.",
        "Conception des services d’analyse et de détection d’objets.",
      ],
      en: [
        "Contributing to the development of an autonomous surveillance drone for airports and sensitive areas.",
        "Integrating computer vision models.",
        "Designing the analysis and object detection services.",
      ],
    },
    technologies: ["Computer Vision", "Object Detection", "Deep Learning"],
    award: {
      fr: "Finaliste du concours CECFD, ANAC Togo, 2026",
      en: "Finalist, CECFD competition, ANAC Togo, 2026",
    },
    chapter: "aviation",
    category: "ai",
    featured: true,
  },
  {
    slug: "agroshield",
    title: "AgroShield",
    motif: "shield",
    motifNote: {
      fr: "Une feuille gardée par un bouclier.",
      en: "A leaf kept safe behind a shield.",
    },
    domains: ["ai", "backend"],
    start: "2026-08",
    short: {
      fr: "La plateforme qui trace et protège les données des coopératives agricoles.",
      en: "The platform that traces and protects farming cooperatives’ data.",
    },
    points: {
      fr: [
        "Plateforme web pour gérer producteurs, exploitations et documents, isolés par organisation.",
        "Backend Spring Boot en architecture hexagonale : contrôle d’accès par rôle et journal d’audit de chaque consultation, modification ou tentative refusée.",
        "Service d’IA FastAPI qui détecte fraude et phishing, avec un score de risque toujours expliqué. L’IA conseille, le backend décide.",
        "Si le service d’IA tombe, la plateforme continue de fonctionner en mode dégradé.",
        "Réalisée pour le hackathon des Togo IT Days 2026.",
      ],
      en: [
        "Web platform to manage producers, farms and documents, isolated per organization.",
        "Spring Boot backend with a hexagonal architecture: role-based access control and an audit log of every read, change and refused attempt.",
        "FastAPI AI service that detects fraud and phishing, with a risk score that is always explained. The AI advises, the backend decides.",
        "If the AI service goes down, the platform keeps working in degraded mode.",
        "Built for the Togo IT Days 2026 hackathon.",
      ],
    },
    technologies: ["Spring Boot", "Java", "FastAPI", "Python", "TypeScript", "PostgreSQL", "Redis", "Docker"],
    award: {
      fr: "Prix AgroCyber, Togo IT Days, 2026",
      en: "AgroCyber Prize, Togo IT Days, 2026",
    },
    github: "https://github.com/HordRicJr/agroshield",
    chapter: "tech",
    category: "backend",
    featured: true,
  },
  {
    slug: "akomagni",
    title: "Akomagni",
    motif: "spiral",
    motifNote: {
      fr: "Un seul fil, enroulé en plusieurs chemins de travail.",
      en: "A single thread, wound into many workflows.",
    },
    domains: ["ai"],
    start: "2026-08",
    end: "now",
    short: {
      fr: "Un poste de travail IA open source, en ligne de commande.",
      en: "An open-source AI workstation for the command line.",
    },
    points: {
      fr: [
        "Réunit modèles, agents, workflows et mémoire dans un même environnement.",
        "Décrivez un objectif en langage courant : Akomagni choisit l’agent, la compétence et le workflow adaptés.",
        "Fonctionne avec des modèles locaux, des services cloud ou les deux, dont Microsoft Foundry.",
        "Sous licence Apache 2.0, avec documentation et site publics.",
      ],
      en: [
        "Brings models, agents, workflows and memory into one environment.",
        "Describe a goal in plain language: Akomagni picks the right agent, skill and workflow.",
        "Works with local models, cloud services or both, including Microsoft Foundry.",
        "Apache 2.0 licensed, with public documentation and website.",
      ],
    },
    technologies: ["Python", "Microsoft Foundry", "Hugging Face", "Multi-agent"],
    github: "https://github.com/HordRicJr/Akomagni",
    live: "https://hordricjr.github.io/Akomagni/",
    chapter: "tech",
    category: "ai",
    featured: true,
  },
  {
    slug: "cona",
    title: "Cɔna",
    motif: "cowrie",
    motifNote: {
      fr: "Le cauri, première monnaie de la côte.",
      en: "The cowrie, the first money of the coast.",
    },
    domains: ["backend", "ai"],
    start: "2026-06",
    end: "now",
    short: {
      fr: "Ventes, stocks et factures des commerces, avec un assistant intégré.",
      en: "Sales, stock and invoices for shops, with a built-in assistant.",
    },
    points: {
      fr: [
        "Développement d’une API SaaS multi-tenant : chaque boutique est isolée des autres.",
        "Gestion des ventes, des stocks, des catalogues et de la facturation.",
        "Conception d’un assistant intelligent intégré à la plateforme.",
      ],
      en: [
        "Developing a multi-tenant SaaS API: each shop is isolated from the others.",
        "Sales, inventory, catalog and invoicing management.",
        "Designing an intelligent assistant built into the platform.",
      ],
    },
    technologies: ["REST API", "SaaS", "Multi-tenant"],
    chapter: "africa",
    category: "backend",
    featured: true,
  },
  {
    slug: "ojusmart",
    title: "OjuSmart",
    motif: "lens",
    motifNote: {
      fr: "« Ojú », l’œil en yoruba, vu à travers des lentilles superposées.",
      en: "“Ojú”, the eye in Yoruba, seen through stacked lenses.",
    },
    domains: ["ai", "backend"],
    start: "2026-06",
    short: {
      fr: "Un microservice qui donne la vue à une application Spring Boot.",
      en: "A microservice that gives a Spring Boot application sight.",
    },
    points: {
      fr: [
        "Microservice d’inférence IA sans état, avec FastAPI et PyTorch.",
        "Trois endpoints : analyse de signatures (ResNet50), détection d’émotions et description d’images (BLIP).",
        "Consommés par un backend Spring Boot.",
      ],
      en: [
        "Stateless AI inference microservice built with FastAPI and PyTorch.",
        "Three endpoints: signature analysis (ResNet50), emotion detection and image description (BLIP).",
        "Consumed by a Spring Boot backend.",
      ],
    },
    technologies: ["FastAPI", "Python", "PyTorch", "Computer Vision", "Hugging Face", "Docker"],
    github: "https://github.com/HordRicJr/ojuSmartAI",
    chapter: "tech",
    category: "ai",
  },
  {
    slug: "ubuntu-aire-lab",
    title: "Ubuntu Aire Lab",
    motif: "apron",
    motifNote: {
      fr: "Des avions rangés nez au centre, comme sur une aire de stationnement.",
      en: "Aircraft parked nose-in, as on an apron.",
    },
    domains: ["aviation", "backend"],
    start: "2025-12",
    short: {
      fr: "La gestion des aires de stationnement des avions.",
      en: "Aircraft parking area management.",
    },
    points: {
      fr: [
        "Développement du backend avec FastAPI.",
        "Documentation de l’API avec Swagger.",
        "Déploiement sur une machine virtuelle Azure.",
      ],
      en: [
        "Backend development with FastAPI.",
        "API documentation with Swagger.",
        "Deployment on an Azure virtual machine.",
      ],
    },
    technologies: ["FastAPI", "Python", "Swagger", "Azure", "Docker"],
    chapter: "aviation",
    category: "backend",
  },
  {
    slug: "akomagni-automate",
    title: "AkomagniAutomate",
    motif: "trefoil",
    motifNote: {
      fr: "Trois agents autour d’une même tâche : planifier, exécuter, réviser.",
      en: "Three agents around one task: plan, execute, review.",
    },
    domains: ["ai"],
    start: "2026-07",
    short: {
      fr: "Des agents IA qui travaillent ensemble, entièrement hors ligne.",
      en: "AI agents that work together, entirely offline.",
    },
    points: {
      fr: [
        "Conception d’une architecture multi-agents.",
        "Agents dédiés à la planification, à l’exécution et à la révision.",
        "Mise en place d’un moteur de recherche documentaire.",
        "Modèles exécutés en local, sans dépendre d’un service cloud.",
      ],
      en: [
        "Designed a multi-agent architecture.",
        "Agents dedicated to planning, execution and review.",
        "Implemented a document search engine.",
        "Models run locally, with no dependency on a cloud service.",
      ],
    },
    technologies: ["Python", "Multi-agent", "RAG", "Docker"],
    github: "https://github.com/HordRicJr/Akomagni-Automate",
    chapter: "tech",
    category: "ai",
  },
  {
    slug: "scholarway",
    title: "Scholarway",
    motif: "fork",
    motifNote: {
      fr: "Un chemin qui bifurque, puis bifurque encore.",
      en: "A path that forks, then forks again.",
    },
    domains: ["ai", "mobile"],
    start: "2025-10",
    end: "2026-02",
    short: {
      fr: "L’orientation scolaire des nouveaux bacheliers.",
      en: "School guidance for new graduates.",
    },
    points: {
      fr: [
        "Développement d’une plateforme d’orientation scolaire.",
        "Intégration de modèles d’intelligence artificielle pour le matching.",
        "Conception d’un chatbot d’accompagnement.",
      ],
      en: [
        "Developed a school guidance platform.",
        "Integrated artificial intelligence models for matching.",
        "Designed a support chatbot.",
      ],
    },
    technologies: ["Flutter", "Machine Learning", "Chatbot"],
    chapter: "tech",
    category: "mobile",
  },
  {
    slug: "hordvoice",
    title: "HordVoice",
    motif: "record",
    motifNote: {
      fr: "Le disque, un classique du wax, avec une onde vocale au centre.",
      en: "The gramophone record, a wax classic, with a voice wave at its center.",
    },
    domains: ["ai", "mobile"],
    start: "2025-02",
    end: "2025-10",
    short: {
      fr: "Un assistant vocal qui écoute et qui répond.",
      en: "A voice assistant that listens and answers.",
    },
    points: {
      fr: [
        "Intégration de la reconnaissance et de la synthèse vocales.",
        "Utilisation des services Azure AI.",
        "Gestion des données avec PostgreSQL.",
      ],
      en: [
        "Integrated speech-to-text and text-to-speech.",
        "Used Azure AI services.",
        "Managed data with PostgreSQL.",
      ],
    },
    technologies: ["Flutter", "Azure AI", "PostgreSQL"],
    github: "https://github.com/HordRicJr/HordVoice",
    chapter: "tech",
    category: "ai",
  },
  {
    slug: "kifabank",
    title: "KifaBank",
    motif: "chain",
    motifNote: {
      fr: "Des anneaux liés : des services séparés qui tiennent ensemble.",
      en: "Linked rings: separate services that hold together.",
    },
    domains: ["backend"],
    start: "2025-03",
    end: "2026-04",
    short: {
      fr: "Une banque numérique en microservices.",
      en: "A digital bank built from microservices.",
    },
    points: {
      fr: [
        "Conception d’une architecture basée sur les microservices.",
        "Développement avec Spring Boot.",
        "Conteneurisation des services avec Docker.",
      ],
      en: [
        "Designed a microservices-based architecture.",
        "Developed with Spring Boot.",
        "Containerized the services with Docker.",
      ],
    },
    technologies: ["Spring Boot", "Java", "Microservices", "Docker"],
    chapter: "tech",
    category: "backend",
  },
  {
    slug: "scai-tutor",
    title: "SCAI Tutor",
    motif: "book",
    motifNote: {
      fr: "Le livre ouvert, d’après les pagnes « ABC » de la rentrée.",
      en: "The open book, after the back-to-school “ABC” cloths.",
    },
    domains: ["mobile"],
    start: "2025-02",
    end: "now",
    short: {
      fr: "Une plateforme éducative qui accompagne les apprenants.",
      en: "An educational platform that supports learners.",
    },
    points: {
      fr: [
        "Contribution à une plateforme éducative destinée à l’accompagnement des apprenants.",
        "Participation au développement de fonctionnalités d’apprentissage.",
      ],
      en: [
        "Contributing to an educational platform that supports learners.",
        "Helping develop learning features.",
      ],
    },
    technologies: ["Flutter", "GetX"],
    chapter: "tech",
    category: "mobile",
  },
  {
    slug: "ijeaf",
    title: "IJEAF",
    motif: "basket",
    motifNote: {
      fr: "La vannerie, le marché de ceux qui fabriquent.",
      en: "Basket weave, the market of those who make things.",
    },
    domains: ["mobile", "backend"],
    start: "2024",
    end: "now",
    short: {
      fr: "La plateforme Made in Africa des producteurs, artisans et PME.",
      en: "The Made in Africa platform for producers, artisans and small businesses.",
    },
    points: {
      fr: [
        "Fondateur et CEO : pilotage produit, priorisation et expérience utilisateur.",
        "Coordination technique d’une place de marché tournée vers le Made in Africa et la diaspora.",
      ],
      en: [
        "Founder and CEO: product leadership, prioritization and user experience.",
        "Technical coordination of a marketplace focused on Made in Africa and the diaspora.",
      ],
    },
    technologies: ["Flutter", "FastAPI", "Spring Boot"],
    live: "https://ijeaf.africa",
    chapter: "africa",
    category: "mobile",
  },
  {
    slug: "idile",
    title: "Idile",
    motif: "household",
    motifNote: {
      fr: "« Ìdílé », la maisonnée en yoruba : des cases autour d’une cour.",
      en: "“Ìdílé”, the household in Yoruba: huts around a courtyard.",
    },
    domains: ["mobile"],
    start: "2025",
    short: {
      fr: "Le patrimoine africain à explorer, même sans connexion.",
      en: "African heritage to explore, even offline.",
    },
    points: {
      fr: [
        "Application mobile pour découvrir musées, sites, contes et figures historiques du continent.",
        "Contenus stockés sur l’appareil et consultables hors ligne.",
      ],
      en: [
        "Mobile app to discover the continent’s museums, sites, tales and historical figures.",
        "Content stored on the device and available offline.",
      ],
    },
    technologies: ["Flutter", "Dart", "GetX"],
    github: "https://github.com/HordRicJr/Idile",
    chapter: "africa",
    category: "mobile",
  },
  {
    slug: "scai-api",
    title: "SCAI API",
    motif: "drawers",
    motifNote: {
      fr: "Les tiroirs d’un meuble d’école, chacun à sa place.",
      en: "The drawers of a school cabinet, each in its place.",
    },
    domains: ["backend"],
    start: "2025-02",
    end: "2026-03",
    short: {
      fr: "L’API de la plateforme éducative SCAI.",
      en: "The API behind the SCAI educational platform.",
    },
    points: {
      fr: ["Backend Laravel de la plateforme SCAI, pour l’écosystème éducatif IndabaX et CoTIA Togo."],
      en: ["Laravel backend of the SCAI platform, for the IndabaX and CoTIA Togo education ecosystem."],
    },
    technologies: ["Laravel", "PHP", "REST API"],
    chapter: "tech",
    category: "backend",
  },
  {
    slug: "hordmaps",
    title: "HordMaps",
    motif: "pin",
    motifNote: {
      fr: "Des repères plantés sur des lignes de niveau.",
      en: "Pins dropped on contour lines.",
    },
    domains: ["mobile"],
    start: "2025",
    short: {
      fr: "Écoles, pharmacies et hôpitaux autour de soi.",
      en: "Schools, pharmacies and hospitals around you.",
    },
    points: {
      fr: [
        "Application de cartographie qui localise les lieux utiles.",
        "Stockage local et mode hors ligne.",
      ],
      en: ["Mapping app that locates useful places.", "Local storage and offline mode."],
    },
    technologies: ["Flutter", "OpenStreetMap", "SQLite"],
    github: "https://github.com/HordRicJr/HordMaps",
    chapter: "tech",
    category: "mobile",
  },
];

export const PROJECT_BY_SLUG = new Map(PROJECTS.map((p) => [p.slug, p]));
