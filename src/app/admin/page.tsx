"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { NamePrint, printSize } from "@/components/cloth/NamePrint";
import { nameWords } from "@/lib/nameLetters";

const OWNER = nameWords("ASSOUN Akomagni Kodjovi Rodrigue");

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isShown, setIsShown] = useState(false);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setError("");
    const res = await fetch("/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ password }),
    });
    setLoading(false);
    if (!res.ok) {
      setError(
        res.status === 429
          ? "Trop d’essais. Réessayez dans 15 minutes."
          : res.status === 503
            ? "ADMIN_PASSWORD ou AUTH_SECRET manque sur le serveur."
            : "Mot de passe incorrect."
      );
      return;
    }
    router.push("/admin/dashboard");
    router.refresh();
  }

  return (
    <main className="login">
      <div className="login__cloth">
        <NamePrint words={OWNER} dye={0} id="login" {...printSize(1100, 1400)} />
      </div>
      <form onSubmit={(e) => void onSubmit(e)}>
        <h1>Administration</h1>
        <label className="field">
          <span>Mot de passe</span>
          <input
            type={isShown ? "text" : "password"}
            autoComplete="current-password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            aria-describedby="login-error"
          />
        </label>
        <label className="field field--check">
          <input type="checkbox" checked={isShown} onChange={(e) => setIsShown(e.target.checked)} />
          Afficher le mot de passe
        </label>
        <p className="login__error" id="login-error" role="alert">
          {error}
        </p>
        <button type="submit" className="button" disabled={loading}>
          {loading ? "Connexion…" : "Entrer"}
        </button>
        <Link className="link" href="/">
          Retour au site
        </Link>
      </form>
    </main>
  );
}
