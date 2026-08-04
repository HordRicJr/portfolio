"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Lock, LogIn } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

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
      setError("Mot de passe invalide");
      return;
    }
    router.push("/admin/dashboard");
    router.refresh();
  }

  return (
    <main className="flex min-h-screen items-center justify-center bg-indigo-yoruba-950 px-4">
      <form
        onSubmit={onSubmit}
        className="mask-frame w-full max-w-md rounded-2xl p-8"
      >
        <div className="mb-6 flex items-center gap-3 text-gold-soft">
          <Lock className="h-5 w-5" strokeWidth={1.75} />
          <h1 className="font-display text-2xl text-white">Admin ASSOUN</h1>
        </div>
        <label className="block text-sm text-indigo-yoruba-200">
          Mot de passe
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="mt-1 w-full rounded-xl border border-white/10 bg-indigo-yoruba-900 px-3 py-2.5 text-white outline-none focus:border-gold-soft/50"
          />
        </label>
        {error ? <p className="mt-2 text-sm text-red-300">{error}</p> : null}
        <button
          type="submit"
          disabled={loading}
          className="mt-6 inline-flex w-full items-center justify-center gap-2 rounded-full bg-gold-soft py-2.5 text-sm font-medium text-indigo-yoruba-950 hover:bg-gold-bright disabled:opacity-60"
        >
          <LogIn className="h-4 w-4" strokeWidth={1.75} />
          Entrer
        </button>
      </form>
    </main>
  );
}
