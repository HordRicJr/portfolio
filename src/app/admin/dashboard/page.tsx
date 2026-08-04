import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { getDb } from "@/lib/db";
import {
  profile,
  projects,
  events,
  appointmentSlots,
  certifications,
} from "@/lib/db/schema";
import { asc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  const db = getDb();
  const [profileRow] = await db.select().from(profile).limit(1);
  const projectRows = await db.select().from(projects).orderBy(asc(projects.sortOrder));
  const eventRows = await db.select().from(events).orderBy(asc(events.startsAt));
  const slotRows = await db
    .select()
    .from(appointmentSlots)
    .orderBy(asc(appointmentSlots.startsAt));
  const certificationRows = await db
    .select()
    .from(certifications)
    .orderBy(asc(certifications.sortOrder), asc(certifications.id));

  return (
    <AdminDashboard
      profile={profileRow}
      projects={projectRows}
      events={eventRows}
      slots={slotRows}
      certifications={certificationRows}
    />
  );
}
