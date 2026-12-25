import nodemailer from "nodemailer";
import { formatPartialDate } from "@/lib/dates";
import type { Locale } from "@/lib/i18n";

type BookingMail = {
  to: string;
  name: string;
  email: string;
  topic?: string | null;
  message: string;
  /** YYYY-MM-DD */
  date: string;
  time: string;
  /** Language the visitor was browsing in, used for their confirmation. */
  locale: Locale;
  /** The booking reference printed on the visitor's boarding pass. */
  reference: string;
};

function buildTransporter() {
  const user = process.env.GMAIL_USER || process.env.CONTACT_EMAIL;
  const pass = process.env.GMAIL_APP_PASSWORD?.replace(/\s+/g, "");
  if (!user || !pass) return null;
  return {
    user,
    transporter: nodemailer.createTransport({
      host: "smtp.gmail.com",
      port: 465,
      secure: true,
      auth: { user, pass },
    }),
  };
}

export async function sendBookingNotification(payload: BookingMail) {
  const mail = buildTransporter();
  if (!mail) {
    console.warn(
      "[mail] GMAIL_USER / GMAIL_APP_PASSWORD missing: booking saved, email skipped"
    );
    return { sent: false as const };
  }

  const { user, transporter } = mail;
  const topic = payload.topic?.trim() || "Prise de contact";
  const slot = `${formatPartialDate(payload.date, "fr")} à ${payload.time} (GMT)`;
  const subject = `[RDV] ${payload.name}, ${slot} : ${topic}`;

  const text = [
    "Nouvelle demande de rendez-vous (portfolio).",
    "",
    `Expéditeur : ${payload.name}`,
    `E-mail : ${payload.email}`,
    `Objet : ${topic}`,
    `Créneau : ${slot}`,
    `Référence : ${payload.reference}`,
    "",
    "Message :",
    payload.message,
    "",
    "Répondre à cet e-mail renvoie directement vers l'expéditeur.",
  ].join("\n");

  const html = `
    <div style="font-family:Georgia,serif;line-height:1.5;color:#1f1a16">
      <p style="margin:0 0 12px"><strong>Nouvelle demande de rendez-vous</strong></p>
      <p style="margin:0 0 8px"><strong>Expéditeur :</strong> ${escapeHtml(payload.name)}</p>
      <p style="margin:0 0 8px"><strong>E-mail :</strong> <a href="mailto:${escapeHtml(payload.email)}">${escapeHtml(payload.email)}</a></p>
      <p style="margin:0 0 8px"><strong>Objet :</strong> ${escapeHtml(topic)}</p>
      <p style="margin:0 0 16px"><strong>Créneau :</strong> ${escapeHtml(slot)}</p>
      <p style="margin:0 0 16px"><strong>Référence :</strong> ${payload.reference}</p>
      <p style="margin:0 0 6px"><strong>Message :</strong></p>
      <p style="margin:0;white-space:pre-wrap">${escapeHtml(payload.message)}</p>
      <hr style="border:none;border-top:1px solid #ddd;margin:20px 0" />
      <p style="margin:0;font-size:12px;color:#666">Répondre à cet e-mail contacte directement ${escapeHtml(payload.name)}.</p>
    </div>
  `;

  // Display name = visitor (Gmail may still show your account; Reply-To is the visitor).
  await transporter.sendMail({
    from: { name: payload.name, address: user },
    to: payload.to,
    replyTo: { name: payload.name, address: payload.email },
    subject,
    text,
    html,
  });

  // Confirmation to the visitor (so they don't only see a self-sent "me" artifact).
  try {
    await transporter.sendMail({
      from: { name: "ASSOUN Rodrigue", address: user },
      to: payload.email,
      ...confirmation(payload),
    });
  } catch (err) {
    console.error("[mail] visitor confirmation failed", err);
  }

  return { sent: true as const };
}

function confirmation({ name, date, time, locale, reference }: BookingMail) {
  const slot = `${formatPartialDate(date, locale)}, ${time} (GMT)`;
  return locale === "fr"
    ? {
        subject: `Votre demande de rendez-vous du ${slot}`,
        text: [
          `Bonjour ${name},`,
          "",
          "Votre demande de rendez-vous a bien été reçue.",
          `Créneau demandé : ${slot}, heure de Lomé.`,
          `Référence : ${reference}`,
          "",
          "Je vous réponds rapidement pour le confirmer.",
          "",
          "ASSOUN Akomagni Kodjovi Rodrigue",
        ].join("\n"),
      }
    : {
        subject: `Your meeting request for ${slot}`,
        text: [
          `Hello ${name},`,
          "",
          "I have received your meeting request.",
          `Requested slot: ${slot}, Lomé time.`,
          `Reference: ${reference}`,
          "",
          "I will reply shortly to confirm it.",
          "",
          "ASSOUN Akomagni Kodjovi Rodrigue",
        ].join("\n"),
      };
}

function escapeHtml(value: string) {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}
