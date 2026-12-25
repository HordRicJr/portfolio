import Link from "next/link";
import { redirect } from "next/navigation";
import { asc, desc, eq } from "drizzle-orm";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminDashboard, type DashboardData } from "@/components/admin/AdminDashboard";
import { readyDb } from "@/lib/db";
import {
  profile,
  projects,
  events,
  appointmentSlots,
  bookings,
  certifications,
  moments,
} from "@/lib/db/schema";

export const dynamic = "force-dynamic";

async function loadDashboard(): Promise<DashboardData> {
  const db = await readyDb();
  const [profileRows, projectRows, eventRows, slotRows, certificationRows, momentRows] =
    await Promise.all([
      db.select().from(profile).limit(1),
      db.select().from(projects).orderBy(asc(projects.sortOrder)),
      db.select().from(events).orderBy(asc(events.startsAt)),
      db
        .select({
          id: appointmentSlots.id,
          startsAt: appointmentSlots.startsAt,
          endsAt: appointmentSlots.endsAt,
          available: appointmentSlots.available,
          booking: {
            id: bookings.id,
            name: bookings.name,
            email: bookings.email,
            topic: bookings.topic,
            message: bookings.message,
            status: bookings.status,
          },
        })
        .from(appointmentSlots)
        .leftJoin(bookings, eq(bookings.slotId, appointmentSlots.id))
        .orderBy(desc(appointmentSlots.startsAt)),
      db.select().from(certifications).orderBy(asc(certifications.sortOrder), asc(certifications.id)),
      db.select().from(moments).orderBy(asc(moments.sortOrder), desc(moments.id)),
    ]);
  return {
    profile: profileRows[0] ?? null,
    projects: projectRows,
    events: eventRows,
    slots: slotRows,
    certifications: certificationRows,
    moments: momentRows,
  };
}

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  let data: DashboardData;
  try {
    data = await loadDashboard();
  } catch (err) {
    // Empty lists would look as if everything had been deleted.
    console.error("Admin dashboard DB load failed:", err);
    return (
      <main className="page">
        <h1>La base de données ne répond pas</h1>
        <p>Rien n’est perdu : vos contenus n’ont pas pu être lus. Attendez une minute, puis réessayez.</p>
        <Link className="button" href="/admin/dashboard">
          Réessayer
        </Link>
      </main>
    );
  }
  const database = process.env.TURSO_DATABASE_URL;
  return (
    <AdminDashboard {...data} now={new Date().toISOString()} isTest={!database || database.startsWith("file:")} />
  );
}
