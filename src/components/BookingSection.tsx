"use client";

import { useMemo, useState } from "react";
import { CalendarDays, Send, CheckCircle2 } from "lucide-react";
import type { Dictionary, Locale } from "@/lib/i18n";

export type Slot = {
  id: number;
  startsAt: string;
  endsAt: string;
};

type Props = {
  dict: Dictionary;
  locale: Locale;
  contactEmail?: string | null;
  embedded?: boolean;
};

function tomorrowIsoDate() {
  const d = new Date();
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 1);
  const y = d.getFullYear();
  const m = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
}

function formatDisplayDate(iso: string, locale: Locale) {
  if (!iso) return "";
  const [y, m, d] = iso.split("-");
  if (!y || !m || !d) return iso;
  return locale === "fr" ? `${d}/${m}/${y}` : `${m}/${d}/${y}`;
}

const HOURS = Array.from({ length: ((21 - 7) * 2) + 2 }, (_, i) => {
  const totalMinutes = 7 * 60 + i * 30;
  const h = Math.floor(totalMinutes / 60);
  const m = totalMinutes % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}`;
}); // 07:00 → 21:30

const fieldClass =
  "mt-1 w-full rounded-xl border border-[var(--card-border)] bg-[var(--card)] px-3 py-2.5 text-[var(--ink)] outline-none focus:border-[var(--gold)]";

export function BookingSection({
  dict,
  locale,
  contactEmail,
  embedded,
}: Props) {
  const minDate = useMemo(() => tomorrowIsoDate(), []);
  const [date, setDate] = useState(minDate);
  const [time, setTime] = useState("10:00");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState("");
  const [message, setMessage] = useState("");
  const [status, setStatus] = useState<"idle" | "loading" | "done" | "error">(
    "idle"
  );
  const [errorMsg, setErrorMsg] = useState("");

  const urgentEmail = contactEmail || "assounrodrigue5@gmail.com";

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setStatus("loading");
    setErrorMsg("");
    try {
      const res = await fetch("/api/bookings", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ date, time, name, email, topic, message }),
      });
      if (!res.ok) {
        const data = (await res.json().catch(() => null)) as {
          error?: string;
        } | null;
        throw new Error(data?.error || "fail");
      }
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setErrorMsg(
        err instanceof Error && err.message !== "fail"
          ? err.message
          : dict.booking.error
      );
    }
  }

  const Wrapper = embedded ? "div" : "section";

  return (
    <Wrapper
      id={embedded ? undefined : "booking"}
      className={embedded ? "w-full" : "chapter-shell"}
    >
      <p className="text-xs font-semibold uppercase tracking-[0.22em] text-[var(--gold)]">
        {dict.nav.book}
      </p>
      <h2 className="mt-2 font-display text-3xl font-semibold text-[var(--ink)] md:text-4xl">
        {dict.booking.title}
      </h2>
      <p className="mt-3 text-[15px] leading-relaxed text-[var(--muted)]">
        {dict.booking.subtitle}
      </p>
      <p className="mt-2 text-sm leading-relaxed text-[var(--muted)]">
        {dict.booking.notice}{" "}
        <a
          href={`mailto:${urgentEmail}`}
          className="font-medium text-[var(--gold)] underline-offset-2 hover:underline"
        >
          {urgentEmail}
        </a>
        .
      </p>

      {status === "done" ? (
        <div className="mask-frame mt-10 flex items-start gap-3 rounded-2xl p-6 text-[var(--ink)]">
          <CheckCircle2
            className="mt-0.5 h-5 w-5 text-[var(--gold)]"
            strokeWidth={1.75}
          />
          <p>{dict.booking.success}</p>
        </div>
      ) : (
        <form onSubmit={onSubmit} className="mt-8 space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <label className="block text-sm font-medium text-[var(--muted)]">
              {dict.booking.date}
              <span className="mt-0.5 block text-xs font-normal text-[var(--muted)]">
                {dict.booking.dateHint}{" "}
                {date ? `(${formatDisplayDate(date, locale)})` : null}
              </span>
              <input
                required
                type="date"
                min={minDate}
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className={fieldClass}
              />
            </label>
            <label className="block text-sm font-medium text-[var(--muted)]">
              {dict.booking.time}
              <select
                required
                value={time}
                onChange={(e) => setTime(e.target.value)}
                className={fieldClass}
              >
                {HOURS.map((h) => (
                  <option key={h} value={h}>
                    {h}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="block text-sm font-medium text-[var(--muted)]">
            {dict.booking.name}
            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium text-[var(--muted)]">
            {dict.booking.email}
            <input
              required
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium text-[var(--muted)]">
            {dict.booking.topic}
            <input
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              className={fieldClass}
            />
          </label>
          <label className="block text-sm font-medium text-[var(--muted)]">
            {dict.booking.message}
            <textarea
              required
              minLength={10}
              rows={4}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              className={fieldClass}
            />
          </label>
          <button
            type="submit"
            disabled={status === "loading"}
            className="inline-flex items-center gap-2 rounded-full bg-[var(--gold)] px-5 py-2.5 text-sm font-medium text-[#fffaf3] transition hover:bg-[var(--gold-bright)] disabled:opacity-60"
          >
            {status === "loading" ? (
              <CalendarDays className="h-4 w-4 animate-pulse" strokeWidth={1.75} />
            ) : (
              <Send className="h-4 w-4" strokeWidth={1.75} />
            )}
            {dict.booking.submit}
          </button>
          {status === "error" ? (
            <p className="text-sm text-red-500">{errorMsg || dict.booking.error}</p>
          ) : null}
        </form>
      )}
    </Wrapper>
  );
}
