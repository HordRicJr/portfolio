import { mkdirSync } from "fs";
import { getClient, getDb } from "./index";
import { profile, projects, events, appointmentSlots } from "./schema";
import { CV_EN, CV_FR } from "../cv-content";

const now = new Date().toISOString();

async function ensureTables() {
  mkdirSync("data", { recursive: true });
  const client = getClient();
  await client.executeMultiple(`
CREATE TABLE IF NOT EXISTS profile (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  full_name TEXT NOT NULL,
  headline_fr TEXT NOT NULL,
  headline_en TEXT NOT NULL,
  bio_fr TEXT NOT NULL,
  bio_en TEXT NOT NULL,
  objectives_fr TEXT NOT NULL,
  objectives_en TEXT NOT NULL,
  email TEXT NOT NULL,
  phone TEXT,
  location TEXT,
  linkedin TEXT,
  github TEXT,
  msa_profile TEXT,
  msa_title TEXT,
  photo_url TEXT,
  cv_fr TEXT DEFAULT '',
  cv_en TEXT DEFAULT '',
  cv_pdf_url TEXT,
  cv_pdf_url_fr TEXT,
  cv_pdf_url_en TEXT,
  updated_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS projects (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title TEXT NOT NULL,
  short_fr TEXT NOT NULL,
  short_en TEXT NOT NULL,
  long_fr TEXT NOT NULL,
  long_en TEXT NOT NULL,
  chapter TEXT NOT NULL,
  technologies TEXT NOT NULL,
  category TEXT NOT NULL,
  date_label TEXT,
  github TEXT,
  live TEXT,
  image TEXT,
  featured INTEGER DEFAULT 0,
  is_private INTEGER DEFAULT 0,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS events (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slug TEXT NOT NULL UNIQUE,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  desc_fr TEXT NOT NULL,
  desc_en TEXT NOT NULL,
  location TEXT,
  starts_at TEXT NOT NULL,
  ends_at TEXT,
  url TEXT,
  published INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS appointment_slots (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  starts_at TEXT NOT NULL,
  ends_at TEXT NOT NULL,
  timezone TEXT DEFAULT 'Africa/Lome',
  available INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS bookings (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  slot_id INTEGER NOT NULL,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TEXT NOT NULL
);
CREATE TABLE IF NOT EXISTS certifications (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  issuer TEXT,
  year TEXT,
  file_url TEXT NOT NULL,
  sort_order INTEGER DEFAULT 0,
  created_at TEXT NOT NULL
);
`);
  // Soft-migrate older local DBs
  try {
    await client.execute("ALTER TABLE profile ADD COLUMN cv_fr TEXT DEFAULT ''");
  } catch {
    /* exists */
  }
  try {
    await client.execute("ALTER TABLE profile ADD COLUMN cv_en TEXT DEFAULT ''");
  } catch {
    /* exists */
  }
  try {
    await client.execute("ALTER TABLE profile ADD COLUMN cv_pdf_url TEXT");
  } catch {
    /* exists */
  }
  try {
    await client.execute("ALTER TABLE profile ADD COLUMN cv_pdf_url_fr TEXT");
  } catch {
    /* exists */
  }
  try {
    await client.execute("ALTER TABLE profile ADD COLUMN cv_pdf_url_en TEXT");
  } catch {
    /* exists */
  }
}

async function seed() {
  await ensureTables();
  const db = getDb();
  const client = getClient();

  await client.execute("DELETE FROM bookings");
  await client.execute("DELETE FROM appointment_slots");
  await client.execute("DELETE FROM events");
  await client.execute("DELETE FROM projects");
  await client.execute("DELETE FROM profile");

  await db.insert(profile).values({
    fullName: "ASSOUN",
    headlineFr:
      "CEO IJEAF · Product builder à l’intersection Afrique, aviation et IA · MSA Senior",
    headlineEn:
      "CEO IJEAF · Product builder at the intersection of Africa, aviation & AI · MSA Senior",
    bioFr: `Je relie Made in Africa, aviation et intelligence artificielle en produits et en communautés, pour faire décoller des solutions africaines utiles, scalables et portées par les talents locaux.`,
    bioEn: `I connect Made in Africa, aviation, and artificial intelligence through products and communities, to help take off African solutions that are useful, scalable, and powered by local talent.`,
    objectivesFr: `Scaler IJEAF et le commerce Made in Africa · Soutenir l'Agenda 2063 via le numérique · Renforcer le leadership jeunesse et l'inclusion tech · Croiser aviation, IA et culture africaine dans des produits concrets.`,
    objectivesEn: `Scale IJEAF and Made-in-Africa commerce · Support Agenda 2063 through digital · Strengthen youth leadership and tech inclusion · Bridge aviation, AI, and African culture in real products.`,
    email: "assounrodrigue5@gmail.com",
    phone: "+22893325501",
    location: "Lomé, Togo",
    linkedin: "https://www.linkedin.com/in/hordric/",
    github: "https://github.com/HordRicJr",
    msaProfile:
      "https://mvp.microsoft.com/fr-FR/studentambassadors/profile/75b4a989-90ea-4a16-8fce-0ccb4bbefe04",
    msaTitle: "MSA Senior",
    photoUrl: "/images/profile.jpg",
    cvFr: CV_FR,
    cvEn: CV_EN,
    cvPdfUrl: null,
    cvPdfUrlFr: null,
    cvPdfUrlEn: null,
    updatedAt: now,
  });

  const projectRows = [
    {
      slug: "ijeaf",
      title: "IJEAF",
      shortFr: "Plateforme Made in Africa pour producteurs, artisans et PME.",
      shortEn: "Made-in-Africa platform for producers, artisans, and SMEs.",
      longFr:
        "Fondateur & CEO. Pilotage produit, priorisation, UX et coordination technique d’une marketplace orientée écosystème Made in Africa et diaspora.",
      longEn:
        "Founder & CEO. Product leadership, prioritization, UX, and technical coordination for a marketplace focused on Made-in-Africa and diaspora.",
      chapter: "africa",
      technologies: JSON.stringify([
        "Flutter",
        "FastAPI",
        "Spring Boot",
        "CEO",
        "Product Management",
      ]),
      category: "mobile",
      dateLabel: "2024 – Present",
      live: "https://ijeaf.africa",
      featured: true,
      sortOrder: 1,
    },
    {
      slug: "idile",
      title: "Idile",
      shortFr: "Découverte immersive du patrimoine africain.",
      shortEn: "Immersive discovery of African heritage.",
      longFr:
        "Application mobile pour explorer le patrimoine culturel, historique et naturel africain : cartographie, multimédia, mode hors-ligne.",
      longEn:
        "Mobile app to explore African cultural, historical, and natural heritage: maps, multimedia, offline mode.",
      chapter: "africa",
      technologies: JSON.stringify(["Flutter", "Dart", "Firebase", "GetX"]),
      category: "mobile",
      dateLabel: "2025",
      github: "https://github.com/HordRicJr/Idile",
      featured: true,
      sortOrder: 2,
    },
    {
      slug: "cona",
      title: "Cɔna",
      shortFr: "API SaaS multi-tenant de gestion commerciale avec assistant IA.",
      shortEn: "Multi-tenant SaaS commerce API with AI assistant.",
      longFr:
        "Catalogue, ventes, stock, facturation. Chaque boutique est un tenant isolé avec séparation stricte des données.",
      longEn:
        "Catalog, sales, inventory, invoicing. Each shop is an isolated tenant with strict data separation.",
      chapter: "africa",
      technologies: JSON.stringify(["API", "SaaS", "Multi-tenant", "AI"]),
      category: "backend",
      dateLabel: "2026 – Present",
      featured: true,
      sortOrder: 3,
    },
    {
      slug: "ubuntu-aire-lab",
      title: "Ubuntu Aire Lab",
      shortFr: "Gestion des aires de stationnement. Symposium sécurité aérienne.",
      shortEn: "Aircraft stand management. Aviation safety symposium.",
      longFr:
        "Backend FastAPI + Swagger, déployé sur Azure VM pour le Symposium sur la sûreté de l’aviation civile à Lomé. Lié au Prix Pilote du Futur (ANAC).",
      longEn:
        "FastAPI + Swagger backend on Azure VM for the Civil Aviation Safety Symposium in Lomé. Linked to Pilot of the Future award (ANAC).",
      chapter: "aviation",
      technologies: JSON.stringify(["FastAPI", "Python", "Azure", "Docker", "Swagger"]),
      category: "backend",
      dateLabel: "Décembre 2025",
      featured: true,
      sortOrder: 4,
    },
    {
      slug: "hordvoice",
      title: "HordVoice",
      shortFr: "Assistant vocal IA. Speech Azure + PostgreSQL.",
      shortEn: "AI voice assistant. Azure Speech + PostgreSQL.",
      longFr:
        "Application Flutter d’IA vocale : Speech-to-Text, Text-to-Speech via Azure, ML et base PostgreSQL.",
      longEn:
        "Flutter voice AI app: Speech-to-Text, Text-to-Speech via Azure, ML, and PostgreSQL.",
      chapter: "tech",
      technologies: JSON.stringify(["Flutter", "Azure AI Speech", "PostgreSQL", "GetX"]),
      category: "ai",
      dateLabel: "Fév 2025 – Oct 2025",
      github: "https://github.com/HordRicJr/HordVoice",
      featured: true,
      sortOrder: 5,
    },
    {
      slug: "scholarway",
      title: "Scholarway",
      shortFr: "Orientation scolaire intelligente pour nouveaux bacheliers.",
      shortEn: "Smart academic guidance for new graduates.",
      longFr:
        "Matching IA, chatbot et optimisation des algorithmes de recherche pour l’orientation post-bac.",
      longEn:
        "AI matching, chatbot, and search optimization for post-secondary guidance.",
      chapter: "tech",
      technologies: JSON.stringify(["Flutter", "AI Matching", "Chatbot"]),
      category: "mobile",
      dateLabel: "Oct 2025 – 2026",
      featured: true,
      sortOrder: 6,
    },
    {
      slug: "scai-tutor",
      title: "SCAI Tutor",
      shortFr: "Plateforme scolaire mobile Flutter pour l'éducation (IndabaX / COTIA).",
      shortEn: "Flutter school platform for education (IndabaX / COTIA).",
      longFr:
        "Développement mobile SCAI Tutor pour IndabaX : expérience éducative avec Flutter et GetX. Contexte COTIA Togo, février 2025 à mars 2026.",
      longEn:
        "SCAI Tutor mobile app for IndabaX: educational experience with Flutter and GetX. COTIA Togo context, February 2025 to March 2026.",
      chapter: "tech",
      technologies: JSON.stringify(["Flutter", "GetX", "Education", "IndabaX"]),
      category: "mobile",
      dateLabel: "Fév 2025 – Mars 2026",
      featured: true,
      sortOrder: 6,
    },
    {
      slug: "scai-api",
      title: "SCAI API",
      shortFr: "API Laravel pour SCAI / IndabaX (COTIA Togo).",
      shortEn: "Laravel API for SCAI / IndabaX (COTIA Togo).",
      longFr:
        "Backend Laravel de la plateforme SCAI : APIs pour l'écosystème éducatif IndabaX, en lien avec COTIA Togo (février 2025 à mars 2026).",
      longEn:
        "Laravel backend for the SCAI platform: APIs for the IndabaX education ecosystem, linked to COTIA Togo (February 2025 to March 2026).",
      chapter: "tech",
      technologies: JSON.stringify(["Laravel", "PHP", "API", "IndabaX"]),
      category: "backend",
      dateLabel: "Fév 2025 – Mars 2026",
      featured: true,
      sortOrder: 6,
    },
    {
      slug: "ojusmart",
      title: "OjuSmart",
      shortFr: "Microservice d’inférence vision (FastAPI + PyTorch).",
      shortEn: "Vision inference microservice (FastAPI + PyTorch).",
      longFr:
        "Service stateless d’inférence IA consommé par un backend Spring Boot. Trois endpoints de computer vision.",
      longEn:
        "Stateless AI inference service consumed by a Spring Boot backend. Three computer-vision endpoints.",
      chapter: "tech",
      technologies: JSON.stringify(["FastAPI", "PyTorch", "Computer Vision"]),
      category: "ai",
      dateLabel: "Mai – Juin 2026",
      featured: true,
      sortOrder: 7,
    },
    {
      slug: "akomagni-automate",
      title: "AkomagniAutomate",
      shortFr: "Orchestration multi-agents IA 100% locale.",
      shortEn: "Fully local multi-agent AI orchestration.",
      longFr:
        "Agents de planification, exécution et révision avec moteur de recherche documentaire propriétaire.",
      longEn:
        "Planning, execution, and review agents with a proprietary document retrieval engine.",
      chapter: "tech",
      technologies: JSON.stringify(["Multi-agent", "Local AI", "RAG"]),
      category: "ai",
      dateLabel: "Juillet 2026",
      featured: true,
      sortOrder: 8,
    },
    {
      slug: "hordmaps",
      title: "HordMaps",
      shortFr: "Géolocalisation POI via OpenStreetMap.",
      shortEn: "POI geolocation via OpenStreetMap.",
      longFr: "Écoles, pharmacies, hôpitaux. Stockage local et mode hors-ligne.",
      longEn: "Schools, pharmacies, hospitals. Local storage and offline mode.",
      chapter: "tech",
      technologies: JSON.stringify(["Flutter", "OpenStreetMap", "SQLite"]),
      category: "mobile",
      dateLabel: "2025",
      github: "https://github.com/HordRicJr/HordMaps",
      featured: false,
      sortOrder: 20,
    },
    {
      slug: "kifabank",
      title: "Kifabank",
      shortFr: "Banque numérique microservices Spring Boot.",
      shortEn: "Digital bank. Spring Boot microservices.",
      longFr: "Services conteneurisés Docker pour scalabilité et déploiement fluide.",
      longEn: "Dockerized services for scalability and smooth deployment.",
      chapter: "tech",
      technologies: JSON.stringify(["Spring Boot", "Docker", "Microservices"]),
      category: "backend",
      dateLabel: "2025 – 2026",
      featured: false,
      sortOrder: 21,
    },
  ];

  for (const p of projectRows) {
    await db.insert(projects).values({
      ...p,
      image: null,
      live: p.live ?? null,
      isPrivate: false,
      createdAt: now,
    });
  }

  await db.insert(events).values([
    {
      slug: "msa-azure-intro-defitech",
      titleFr: "MSA Togo, Présentation communauté & intro Azure",
      titleEn: "MSA Togo, Community intro & Azure basics",
      descFr:
        "Session animée en tant que Lead MSA UL : découverte du programme Microsoft Learn Student Ambassadors et introduction au cloud Azure.",
      descEn:
        "Session as Lead MSA UL: introduction to the Microsoft Learn Student Ambassadors program and Azure cloud basics.",
      location: "Institut Polytechnique DEFITECH, Salle 302",
      startsAt: "2026-01-17",
      endsAt: null,
      url: "https://mvp.microsoft.com/fr-FR/studentambassadors/profile/75b4a989-90ea-4a16-8fce-0ccb4bbefe04",
      published: true,
      createdAt: now,
    },
    {
      slug: "tournoi-msa-ul-club-gi-epl",
      titleFr: "Tournoi Dev MSA UL × Club Génie Informatique EPL",
      titleEn: "Dev tournament MSA UL × EPL Computer Engineering Club",
      descFr:
        "Challenge étudiant co-porté avec le Club Génie Informatique EPL : automatisation d'un site vitrine et résolution de problèmes concrets.",
      descEn:
        "Student challenge co-led with the EPL Computer Engineering Club: website automation and real problem-solving.",
      location: "École Polytechnique de Lomé",
      startsAt: "2026-03-20",
      endsAt: null,
      url: "https://www.linkedin.com/company/msa-togo",
      published: true,
      createdAt: now,
    },
    {
      slug: "atelier-azure-ai-esgis",
      titleFr: "Atelier pratique, Déployer une IA sur Azure",
      titleEn: "Hands-on workshop, Deploy AI on Azure",
      descFr:
        "Atelier MSA avec Tech Campus Club ESGIS : déployer une IA sur Microsoft Azure Cloud et découvrir les avantages du programme Student Ambassadors.",
      descEn:
        "MSA workshop with Tech Campus Club ESGIS: deploy AI on Microsoft Azure Cloud and explore Student Ambassadors benefits.",
      location: "ESGIS Togo, Adidogomé",
      startsAt: "2026-06-05",
      endsAt: null,
      url: "https://www.linkedin.com/in/hordric",
      published: true,
      createdAt: now,
    },
    {
      slug: "microsoft-build-lome-2026",
      titleFr: "Microsoft Build Lomé 2026, Foundry & GitHub Copilot",
      titleEn: "Microsoft Build Lomé 2026, Foundry & GitHub Copilot",
      descFr:
        "Coordination / direction de Build //localhost:Lomé et session immersive : démonstrations en direct avec Microsoft Foundry et GitHub Copilot (Reactor).",
      descEn:
        "Build //localhost:Lomé coordination/leadership and immersive session: live demos with Microsoft Foundry and GitHub Copilot (Reactor).",
      location: "Open The Box, Lomé",
      startsAt: "2026-06-06",
      endsAt: null,
      url: "https://developer.microsoft.com/fr-fr/reactor/events/27113/",
      published: true,
      createdAt: now,
    },
    {
      slug: "build-lome-africaculture",
      titleFr: "Build Lomé, Ateliers AfricaCulture & Video Compliance",
      titleEn: "Build Lomé, AfricaCulture & Video Compliance labs",
      descFr:
        "Ateliers pratiques présentés lors de Microsoft Build Lomé 2026 autour de projets IA concrets (AfricaCulture, Video Compliance Auditor).",
      descEn:
        "Hands-on labs at Microsoft Build Lomé 2026 around real AI projects (AfricaCulture, Video Compliance Auditor).",
      location: "Open The Box, Lomé",
      startsAt: "2026-06-06",
      endsAt: null,
      url: "https://www.linkedin.com/company/msa-togo",
      published: true,
      createdAt: now,
    },
    {
      slug: "africa-power-platform-2026",
      titleFr: "Africa Power Platform 2026, Speaker (Foundry & MSA)",
      titleEn: "Africa Power Platform 2026, Speaker (Foundry & MSA)",
      descFr:
        "Deux sessions à Épitech Bénin : Microsoft Foundry pour développeurs/innovateurs, et le programme Microsoft Student Ambassadors (leadership & compétences).",
      descEn:
        "Two sessions at Épitech Benin: Microsoft Foundry for developers/innovators, and the Microsoft Student Ambassadors program (leadership & skills).",
      location: "Épitech Bénin, Cotonou",
      startsAt: "2026-06-20",
      endsAt: "2026-06-21",
      url: "https://www.linkedin.com/in/hordric",
      published: true,
      createdAt: now,
    },
    {
      slug: "mug-gabon-devenir-msa-youtube",
      titleFr: "Comment devenir MSA — live YouTube avec MUG Gabon",
      titleEn: "How to become an MSA — YouTube live with MUG Gabon",
      descFr:
        "Session live sur YouTube avec la communauté MUG Gabon : parcours, conseils et étapes pour devenir Microsoft Student Ambassador.",
      descEn:
        "YouTube live session with the MUG Gabon community: path, tips, and steps to become a Microsoft Student Ambassador.",
      location: "YouTube · MUG Gabon",
      startsAt: "2026-06-11",
      endsAt: null,
      url: "https://www.linkedin.com/company/microsoft-user-group-gabon",
      published: true,
      createdAt: now,
    },
    {
      slug: "symposium-aviation-2025",
      titleFr: "Symposium Sûreté Aviation Civile, Pilote du Futur",
      titleEn: "Civil Aviation Safety Symposium, Pilot of the Future",
      descFr:
        "Lauréat du prix Pilote du Futur (ANAC Togo) ; solution Ubuntu Aire Lab pour la gestion des aires de stationnement.",
      descEn:
        "Pilot of the Future laureate (ANAC Togo); Ubuntu Aire Lab solution for aircraft stand management.",
      location: "Lomé, Togo",
      startsAt: "2025-12-01",
      endsAt: null,
      url: null,
      published: true,
      createdAt: now,
    },
    {
      slug: "stand-cafac-awaya-2026",
      titleFr:
        "1re Convention & Exposition africaines du transport aérien, Stand CAFAC & AWAYA",
      titleEn:
        "1st African Air Transport Convention & Exhibition, CAFAC & AWAYA booth",
      descFr:
        "Animation du stand CAFAC et AWAYA lors de la première Convention et Exposition africaines du transport aérien, à l'Hôtel 2 Février de Lomé.",
      descEn:
        "Hosted the CAFAC and AWAYA booth at the first African Air Transport Convention and Exhibition, at Hôtel 2 Février in Lomé.",
      location: "Hôtel 2 Février, Lomé, Togo",
      startsAt: "2026-06-15",
      endsAt: "2026-06-19",
      url: "https://www.linkedin.com/in/hordric",
      published: true,
      createdAt: now,
    },
    {
      slug: "crunch-time-epl-2026",
      titleFr: "Crunch Time EPL, 2e prix innovation",
      titleEn: "EPL Crunch Time, 2nd innovation prize",
      descFr:
        "Concours d'innovation à l'École Polytechnique de Lomé : 2e prix pour un projet tech impactant.",
      descEn:
        "Innovation contest at École Polytechnique de Lomé: 2nd prize for an impactful tech project.",
      location: "École Polytechnique de Lomé",
      startsAt: "2026-03-01",
      endsAt: null,
      url: null,
      published: true,
      createdAt: now,
    },
  ]);

  const slots = [
    "2026-08-10T10:00:00+00:00",
    "2026-08-10T14:00:00+00:00",
    "2026-08-12T09:00:00+00:00",
    "2026-08-14T16:00:00+00:00",
    "2026-08-18T11:00:00+00:00",
  ];
  for (const start of slots) {
    const startDate = new Date(start);
    const endDate = new Date(startDate.getTime() + 45 * 60 * 1000);
    await db.insert(appointmentSlots).values({
      startsAt: startDate.toISOString(),
      endsAt: endDate.toISOString(),
      timezone: "Africa/Lome",
      available: true,
      createdAt: now,
    });
  }

  console.log("Seed complete.");
}

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});
