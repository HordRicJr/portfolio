"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  FolderKanban,
  CalendarDays,
  UserRound,
  Clock3,
  LogOut,
  Plus,
  Trash2,
  FileText,
  Award,
  Camera,
} from "lucide-react";

type Profile = {
  id: number;
  fullName: string;
  headlineFr: string;
  headlineEn: string;
  bioFr: string;
  bioEn: string;
  objectivesFr: string;
  objectivesEn: string;
  email: string;
  cvFr?: string | null;
  cvEn?: string | null;
  cvPdfUrl?: string | null;
  cvPdfUrlFr?: string | null;
  cvPdfUrlEn?: string | null;
} | null;

type Project = {
  id: number;
  slug: string;
  title: string;
  shortFr: string;
  chapter: string;
  featured: boolean | null;
};

type EventRow = {
  id: number;
  slug: string;
  titleFr: string;
  startsAt: string;
};

type Slot = {
  id: number;
  startsAt: string;
  endsAt: string;
  available: boolean | null;
};

type Certification = {
  id: number;
  titleFr: string;
  titleEn: string;
  issuer: string | null;
  year: string | null;
  fileUrl: string;
};

type Moment = {
  id: number;
  titleFr: string;
  titleEn: string;
  captionFr: string | null;
  captionEn: string | null;
  imageUrl: string;
  location: string | null;
  takenAt: string | null;
};

type Props = {
  profile: Profile;
  projects: Project[];
  events: EventRow[];
  slots: Slot[];
  certifications: Certification[];
  moments: Moment[];
};

export function AdminDashboard({
  profile,
  projects,
  events,
  slots,
  certifications,
  moments,
}: Props) {
  const router = useRouter();
  const [tab, setTab] = useState<
    "bio" | "cv" | "certs" | "moments" | "projects" | "events" | "slots"
  >("bio");
  const [bio, setBio] = useState({
    headlineFr: profile?.headlineFr ?? "",
    headlineEn: profile?.headlineEn ?? "",
    bioFr: profile?.bioFr ?? "",
    bioEn: profile?.bioEn ?? "",
    objectivesFr: profile?.objectivesFr ?? "",
    objectivesEn: profile?.objectivesEn ?? "",
  });
  const [cv, setCv] = useState({
    cvPdfUrlFr: profile?.cvPdfUrlFr || profile?.cvPdfUrl || "",
    cvPdfUrlEn: profile?.cvPdfUrlEn || "",
  });
  const [cvFileFr, setCvFileFr] = useState<File | null>(null);
  const [cvFileEn, setCvFileEn] = useState<File | null>(null);
  const [message, setMessage] = useState("");
  const [certForm, setCertForm] = useState({
    titleFr: "",
    titleEn: "",
    issuer: "",
    year: "",
  });
  const [certFile, setCertFile] = useState<File | null>(null);
  const [momentForm, setMomentForm] = useState({
    titleFr: "",
    titleEn: "",
    captionFr: "",
    captionEn: "",
    location: "",
    takenAt: "",
  });
  const [momentFile, setMomentFile] = useState<File | null>(null);

  const [projectForm, setProjectForm] = useState({
    slug: "",
    title: "",
    shortFr: "",
    shortEn: "",
    longFr: "",
    longEn: "",
    chapter: "tech",
    category: "mobile",
    technologies: "Flutter",
    featured: true,
  });

  const [eventForm, setEventForm] = useState({
    slug: "",
    titleFr: "",
    titleEn: "",
    descFr: "",
    descEn: "",
    location: "",
    startsAt: "",
  });

  const [slotForm, setSlotForm] = useState({
    startsAt: "",
    endsAt: "",
  });

  async function logout() {
    await fetch("/api/auth/login", { method: "DELETE" });
    router.push("/admin");
    router.refresh();
  }

  async function saveBio(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/profile", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(bio),
    });
    setMessage(res.ok ? "Bio enregistrée" : "Erreur bio");
    router.refresh();
  }

  async function saveCv(e: React.FormEvent, lang: "fr" | "en") {
    e.preventDefault();
    const file = lang === "fr" ? cvFileFr : cvFileEn;
    if (!file) {
      setMessage(lang === "fr" ? "Choisis le PDF français" : "Choisis le PDF anglais");
      return;
    }
    const body = new FormData();
    body.append("file", file);
    body.append("lang", lang);
    const res = await fetch("/api/cv/upload", { method: "POST", body });
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as {
        detail?: string;
        error?: string;
      } | null;
      setMessage(
        err?.detail
          ? `Erreur upload CV: ${err.detail}`
          : "Erreur upload CV (sur Vercel, active Blob Store)"
      );
      return;
    }
    const data = (await res.json()) as { url?: string };
    if (lang === "fr") {
      setCv((prev) => ({ ...prev, cvPdfUrlFr: data.url ?? "" }));
      setCvFileFr(null);
      setMessage("CV français publié");
    } else {
      setCv((prev) => ({ ...prev, cvPdfUrlEn: data.url ?? "" }));
      setCvFileEn(null);
      setMessage("CV anglais publié");
    }
    router.refresh();
  }

  async function addProject(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/projects", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        ...projectForm,
        technologies: projectForm.technologies.split(",").map((t) => t.trim()),
      }),
    });
    setMessage(res.ok ? "Projet ajouté" : "Erreur projet");
    router.refresh();
  }

  async function deleteProject(id: number) {
    await fetch(`/api/projects?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addEvent(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/events", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(eventForm),
    });
    setMessage(res.ok ? "Événement ajouté" : "Erreur événement");
    router.refresh();
  }

  async function deleteEvent(id: number) {
    await fetch(`/api/events?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addSlot(e: React.FormEvent) {
    e.preventDefault();
    const res = await fetch("/api/slots", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(slotForm),
    });
    setMessage(res.ok ? "Créneau ajouté" : "Erreur créneau");
    router.refresh();
  }

  async function deleteSlot(id: number) {
    await fetch(`/api/slots?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addCertification(e: React.FormEvent) {
    e.preventDefault();
    if (!certFile) {
      setMessage("Choisis un PDF ou une image (JPG, PNG, WEBP)");
      return;
    }
    const body = new FormData();
    body.append("file", certFile);
    body.append("titleFr", certForm.titleFr);
    body.append("titleEn", certForm.titleEn);
    body.append("issuer", certForm.issuer);
    body.append("year", certForm.year);
    const res = await fetch("/api/certifications", { method: "POST", body });
    if (!res.ok) {
      setMessage("Erreur certification");
      return;
    }
    setCertForm({ titleFr: "", titleEn: "", issuer: "", year: "" });
    setCertFile(null);
    setMessage("Certification publiée");
    router.refresh();
  }

  async function deleteCertification(id: number) {
    await fetch(`/api/certifications?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  async function addMoment(e: React.FormEvent) {
    e.preventDefault();
    if (!momentFile) {
      setMessage("Choisis une image (JPG, PNG, WEBP)");
      return;
    }
    const body = new FormData();
    body.append("file", momentFile);
    body.append("titleFr", momentForm.titleFr);
    body.append("titleEn", momentForm.titleEn);
    body.append("captionFr", momentForm.captionFr);
    body.append("captionEn", momentForm.captionEn);
    body.append("location", momentForm.location);
    body.append("takenAt", momentForm.takenAt);
    const res = await fetch("/api/moments", { method: "POST", body });
    if (!res.ok) {
      const err = (await res.json().catch(() => null)) as {
        detail?: string;
      } | null;
      setMessage(err?.detail ? `Erreur moment: ${err.detail}` : "Erreur moment");
      return;
    }
    setMomentForm({
      titleFr: "",
      titleEn: "",
      captionFr: "",
      captionEn: "",
      location: "",
      takenAt: "",
    });
    setMomentFile(null);
    setMessage("Moment fort publié");
    router.refresh();
  }

  async function deleteMoment(id: number) {
    await fetch(`/api/moments?id=${id}`, { method: "DELETE" });
    router.refresh();
  }

  const tabs = [
    { id: "bio" as const, label: "Bio", icon: UserRound },
    { id: "cv" as const, label: "CV", icon: FileText },
    { id: "certs" as const, label: "Certifs", icon: Award },
    { id: "moments" as const, label: "Moments", icon: Camera },
    { id: "projects" as const, label: "Projets", icon: FolderKanban },
    { id: "events" as const, label: "Events", icon: CalendarDays },
    { id: "slots" as const, label: "RDV", icon: Clock3 },
  ];

  return (
    <main className="min-h-screen bg-indigo-yoruba-950 text-indigo-yoruba-100">
      <header className="flex items-center justify-between border-b border-white/10 px-6 py-4">
        <h1 className="font-display text-2xl text-gold-soft">ASSOUN Admin</h1>
        <button
          type="button"
          onClick={logout}
          className="inline-flex items-center gap-2 text-sm text-indigo-yoruba-200 hover:text-white"
        >
          <LogOut className="h-4 w-4" strokeWidth={1.75} />
          Quitter
        </button>
      </header>

      <div className="mx-auto grid max-w-6xl gap-8 px-4 py-8 md:grid-cols-[220px_1fr]">
        <aside className="space-y-2">
          {tabs.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTab(t.id)}
              className={`flex w-full items-center gap-2 rounded-xl px-3 py-2 text-left text-sm ${
                tab === t.id
                  ? "bg-gold-soft/15 text-gold-soft"
                  : "text-indigo-yoruba-200 hover:bg-white/5"
              }`}
            >
              <t.icon className="h-4 w-4" strokeWidth={1.75} />
              {t.label}
            </button>
          ))}
          {message ? (
            <p className="pt-4 text-xs text-gold-bright">{message}</p>
          ) : null}
        </aside>

        <section className="mask-frame rounded-2xl p-6">
          {tab === "bio" ? (
            <form onSubmit={saveBio} className="space-y-3">
              {(
                [
                  ["headlineFr", "Headline FR"],
                  ["headlineEn", "Headline EN"],
                  ["bioFr", "Bio FR"],
                  ["bioEn", "Bio EN"],
                  ["objectivesFr", "Objectifs FR"],
                  ["objectivesEn", "Objectifs EN"],
                ] as const
              ).map(([key, label]) => (
                <label key={key} className="block text-sm">
                  {label}
                  <textarea
                    rows={key.startsWith("headline") ? 2 : 4}
                    value={bio[key]}
                    onChange={(e) => setBio({ ...bio, [key]: e.target.value })}
                    className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2 text-white"
                  />
                </label>
              ))}
              <button
                type="submit"
                className="rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950"
              >
                Enregistrer
              </button>
            </form>
          ) : null}

          {tab === "cv" ? (
            <div className="space-y-8">
              <p className="text-sm text-indigo-yoruba-200">
                Publie un PDF français et un PDF anglais. Les deux sont proposés sur le site.
              </p>

              <form onSubmit={(e) => saveCv(e, "fr")} className="space-y-4 rounded-2xl border border-white/10 p-4">
                <h3 className="font-display text-lg text-white">CV français</h3>
                {cv.cvPdfUrlFr ? (
                  <a
                    href={cv.cvPdfUrlFr}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-sm text-gold-soft hover:text-gold-bright"
                  >
                    Voir le PDF FR →
                  </a>
                ) : (
                  <p className="text-xs text-indigo-yoruba-300">Aucun PDF FR publié.</p>
                )}
                <label className="block text-sm">
                  Fichier PDF (FR)
                  <input
                    type="file"
                    accept="application/pdf"
                    required
                    onChange={(e) => setCvFileFr(e.target.files?.[0] ?? null)}
                    className="mt-1 block w-full text-sm text-indigo-yoruba-200 file:mr-3 file:rounded-full file:border-0 file:bg-gold-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-yoruba-950"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950"
                >
                  Publier le CV FR
                </button>
              </form>

              <form onSubmit={(e) => saveCv(e, "en")} className="space-y-4 rounded-2xl border border-white/10 p-4">
                <h3 className="font-display text-lg text-white">CV anglais</h3>
                {cv.cvPdfUrlEn ? (
                  <a
                    href={cv.cvPdfUrlEn}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-block text-sm text-gold-soft hover:text-gold-bright"
                  >
                    Voir le PDF EN →
                  </a>
                ) : (
                  <p className="text-xs text-indigo-yoruba-300">Aucun PDF EN publié.</p>
                )}
                <label className="block text-sm">
                  Fichier PDF (EN)
                  <input
                    type="file"
                    accept="application/pdf"
                    required
                    onChange={(e) => setCvFileEn(e.target.files?.[0] ?? null)}
                    className="mt-1 block w-full text-sm text-indigo-yoruba-200 file:mr-3 file:rounded-full file:border-0 file:bg-gold-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-yoruba-950"
                  />
                </label>
                <button
                  type="submit"
                  className="rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950"
                >
                  Publier le CV EN
                </button>
              </form>
            </div>
          ) : null}

          {tab === "certs" ? (
            <div className="space-y-8">
              <form onSubmit={addCertification} className="space-y-3">
                <p className="text-sm text-indigo-yoruba-200">
                  Ajoute une certification (PDF ou image JPG/PNG/WEBP) visible sur
                  le portfolio.
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block text-sm">
                    Titre FR
                    <input
                      required
                      value={certForm.titleFr}
                      onChange={(e) =>
                        setCertForm({ ...certForm, titleFr: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    Titre EN
                    <input
                      required
                      value={certForm.titleEn}
                      onChange={(e) =>
                        setCertForm({ ...certForm, titleEn: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    Organisme
                    <input
                      value={certForm.issuer}
                      onChange={(e) =>
                        setCertForm({ ...certForm, issuer: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    Année
                    <input
                      value={certForm.year}
                      onChange={(e) =>
                        setCertForm({ ...certForm, year: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                </div>
                <label className="block text-sm">
                  Fichier (PDF ou image)
                  <input
                    type="file"
                    accept="application/pdf,image/jpeg,image/png,image/webp,image/gif,.pdf,.jpg,.jpeg,.png,.webp,.gif"
                    required
                    onChange={(e) => setCertFile(e.target.files?.[0] ?? null)}
                    className="mt-1 block w-full text-sm text-indigo-yoruba-200 file:mr-3 file:rounded-full file:border-0 file:bg-gold-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-yoruba-950"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Publier
                </button>
              </form>

              <ul className="space-y-2">
                {certifications.map((c) => (
                  <li
                    key={c.id}
                    className="flex items-center justify-between gap-3 rounded-xl border border-white/10 px-3 py-2 text-sm"
                  >
                    <div className="min-w-0">
                      <p className="truncate font-medium text-white">{c.titleFr}</p>
                      <p className="truncate text-xs text-indigo-yoruba-300">
                        {[c.issuer, c.year].filter(Boolean).join(" · ") ||
                          "PDF / image"}
                      </p>
                    </div>
                    <div className="flex shrink-0 items-center gap-2">
                      <a
                        href={c.fileUrl}
                        target="_blank"
                        rel="noreferrer"
                        className="text-xs text-gold-soft hover:text-gold-bright"
                      >
                        Voir
                      </a>
                      <button
                        type="button"
                        onClick={() => deleteCertification(c.id)}
                        className="rounded-full p-1.5 text-red-300 hover:bg-red-500/10"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "moments" ? (
            <div className="space-y-8">
              <form onSubmit={addMoment} className="space-y-3">
                <p className="text-sm text-indigo-yoruba-200">
                  Publie un moment fort (image + titres FR/EN). Visible sur le
                  portfolio.
                </p>
                <div className="grid gap-3 md:grid-cols-2">
                  <label className="block text-sm">
                    Titre FR
                    <input
                      required
                      value={momentForm.titleFr}
                      onChange={(e) =>
                        setMomentForm({ ...momentForm, titleFr: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    Titre EN
                    <input
                      required
                      value={momentForm.titleEn}
                      onChange={(e) =>
                        setMomentForm({ ...momentForm, titleEn: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm md:col-span-2">
                    Légende FR
                    <textarea
                      value={momentForm.captionFr}
                      onChange={(e) =>
                        setMomentForm({
                          ...momentForm,
                          captionFr: e.target.value,
                        })
                      }
                      rows={2}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm md:col-span-2">
                    Légende EN
                    <textarea
                      value={momentForm.captionEn}
                      onChange={(e) =>
                        setMomentForm({
                          ...momentForm,
                          captionEn: e.target.value,
                        })
                      }
                      rows={2}
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    Lieu
                    <input
                      value={momentForm.location}
                      onChange={(e) =>
                        setMomentForm({
                          ...momentForm,
                          location: e.target.value,
                        })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                  <label className="block text-sm">
                    Date
                    <input
                      value={momentForm.takenAt}
                      onChange={(e) =>
                        setMomentForm({ ...momentForm, takenAt: e.target.value })
                      }
                      placeholder="2026-06"
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                </div>
                <label className="block text-sm">
                  Image
                  <input
                    type="file"
                    accept="image/jpeg,image/png,image/webp,image/gif,.jpg,.jpeg,.png,.webp,.gif"
                    required
                    onChange={(e) =>
                      setMomentFile(e.target.files?.[0] ?? null)
                    }
                    className="mt-1 block w-full text-sm text-indigo-yoruba-200 file:mr-3 file:rounded-full file:border-0 file:bg-gold-soft file:px-4 file:py-2 file:text-sm file:font-medium file:text-indigo-yoruba-950"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Publier
                </button>
              </form>

              <ul className="grid gap-3 sm:grid-cols-2">
                {moments.map((m) => (
                  <li
                    key={m.id}
                    className="overflow-hidden rounded-xl border border-white/10"
                  >
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={m.imageUrl}
                      alt={m.titleFr}
                      className="h-36 w-full object-cover"
                    />
                    <div className="flex items-start justify-between gap-2 px-3 py-2">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {m.titleFr}
                        </p>
                        <p className="truncate text-xs text-indigo-yoruba-300">
                          {[m.location, m.takenAt].filter(Boolean).join(" · ") ||
                            "Moment"}
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => deleteMoment(m.id)}
                        className="rounded-full p-1.5 text-red-300 hover:bg-red-500/10"
                        aria-label="Supprimer"
                      >
                        <Trash2 className="h-4 w-4" strokeWidth={1.75} />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "projects" ? (
            <div className="space-y-8">
              <form onSubmit={addProject} className="grid gap-3 md:grid-cols-2">
                {(
                  [
                    ["slug", "slug"],
                    ["title", "title"],
                    ["shortFr", "short FR"],
                    ["shortEn", "short EN"],
                    ["longFr", "long FR"],
                    ["longEn", "long EN"],
                    ["category", "category"],
                    ["technologies", "tech (comma)"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block text-sm">
                    {label}
                    <input
                      required
                      value={projectForm[key]}
                      onChange={(e) =>
                        setProjectForm({ ...projectForm, [key]: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                ))}
                <label className="block text-sm">
                  chapter
                  <select
                    value={projectForm.chapter}
                    onChange={(e) =>
                      setProjectForm({ ...projectForm, chapter: e.target.value })
                    }
                    className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                  >
                    <option value="africa">africa</option>
                    <option value="aviation">aviation</option>
                    <option value="art">art</option>
                    <option value="tech">tech</option>
                  </select>
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950 md:col-span-2"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Ajouter projet
                </button>
              </form>
              <ul className="space-y-2">
                {projects.map((p) => (
                  <li
                    key={p.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2 text-sm"
                  >
                    <span>
                      {p.title} · {p.chapter}
                    </span>
                    <button type="button" onClick={() => deleteProject(p.id)}>
                      <Trash2 className="h-4 w-4 text-red-300" strokeWidth={1.75} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "events" ? (
            <div className="space-y-8">
              <form onSubmit={addEvent} className="grid gap-3 md:grid-cols-2">
                {(
                  [
                    ["slug", "slug"],
                    ["titleFr", "title FR"],
                    ["titleEn", "title EN"],
                    ["descFr", "desc FR"],
                    ["descEn", "desc EN"],
                    ["location", "location"],
                    ["startsAt", "startsAt ISO"],
                  ] as const
                ).map(([key, label]) => (
                  <label key={key} className="block text-sm">
                    {label}
                    <input
                      required={key !== "location"}
                      value={eventForm[key]}
                      onChange={(e) =>
                        setEventForm({ ...eventForm, [key]: e.target.value })
                      }
                      className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                    />
                  </label>
                ))}
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950 md:col-span-2"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Ajouter event
                </button>
              </form>
              <ul className="space-y-2">
                {events.map((ev) => (
                  <li
                    key={ev.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2 text-sm"
                  >
                    <span>{ev.titleFr}</span>
                    <button type="button" onClick={() => deleteEvent(ev.id)}>
                      <Trash2 className="h-4 w-4 text-red-300" strokeWidth={1.75} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}

          {tab === "slots" ? (
            <div className="space-y-8">
              <form onSubmit={addSlot} className="grid gap-3 md:grid-cols-2">
                <label className="block text-sm">
                  Début (ISO)
                  <input
                    required
                    value={slotForm.startsAt}
                    onChange={(e) =>
                      setSlotForm({ ...slotForm, startsAt: e.target.value })
                    }
                    placeholder="2026-08-20T10:00:00.000Z"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                  />
                </label>
                <label className="block text-sm">
                  Fin (ISO)
                  <input
                    required
                    value={slotForm.endsAt}
                    onChange={(e) =>
                      setSlotForm({ ...slotForm, endsAt: e.target.value })
                    }
                    placeholder="2026-08-20T10:45:00.000Z"
                    className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2"
                  />
                </label>
                <button
                  type="submit"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-gold-soft px-4 py-2 text-sm font-medium text-indigo-yoruba-950 md:col-span-2"
                >
                  <Plus className="h-4 w-4" strokeWidth={1.75} />
                  Ajouter créneau
                </button>
              </form>
              <ul className="space-y-2">
                {slots.map((s) => (
                  <li
                    key={s.id}
                    className="flex items-center justify-between rounded-xl border border-white/10 px-3 py-2 text-sm"
                  >
                    <span>
                      {s.startsAt} {s.available ? "" : "(pris)"}
                    </span>
                    <button type="button" onClick={() => deleteSlot(s.id)}>
                      <Trash2 className="h-4 w-4 text-red-300" strokeWidth={1.75} />
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          ) : null}
        </section>
      </div>
    </main>
  );
}
