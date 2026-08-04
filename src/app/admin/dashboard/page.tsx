import { redirect } from "next/navigation";
import { isAdminAuthenticated } from "@/lib/auth";
import { AdminDashboard } from "@/components/admin/AdminDashboard";
import { readyDb } from "@/lib/db";
import {
  profile,
  projects,
  events,
  appointmentSlots,
  certifications,
  moments,
} from "@/lib/db/schema";
import { asc, desc } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function AdminDashboardPage() {
  if (!(await isAdminAuthenticated())) {
    redirect("/admin");
  }

  try {
    const db = await readyDb();
    const [profileRow] = await db.select().from(profile).limit(1);
    const projectRows = await db
      .select()
      .from(projects)
      .orderBy(asc(projects.sortOrder));
    const eventRows = await db
      .select()
      .from(events)
      .orderBy(asc(events.startsAt));
    const slotRows = await db
      .select()
      .from(appointmentSlots)
      .orderBy(asc(appointmentSlots.startsAt));
    const certificationRows = await db
      .select()
      .from(certifications)
      .orderBy(asc(certifications.sortOrder), asc(certifications.id));
    const momentRows = await db
      .select()
      .from(moments)
      .orderBy(asc(moments.sortOrder), desc(moments.id));

    return (
      <AdminDashboard
        profile={profileRow ?? null}
        projects={projectRows}
        events={eventRows}
        slots={slotRows}
        certifications={certificationRows}
        moments={momentRows}
      />
    );
  } catch (err) {
    console.error("Admin dashboard DB load failed:", err);
    return (
      <AdminDashboard
        profile={null}
        projects={[]}
        events={[]}
        slots={[]}
        certifications={[]}
        moments={[]}
      />
    );
  }
}
