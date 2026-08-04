import { sqliteTable, text, integer } from "drizzle-orm/sqlite-core";

export const profile = sqliteTable("profile", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  fullName: text("full_name").notNull(),
  headlineFr: text("headline_fr").notNull(),
  headlineEn: text("headline_en").notNull(),
  bioFr: text("bio_fr").notNull(),
  bioEn: text("bio_en").notNull(),
  objectivesFr: text("objectives_fr").notNull(),
  objectivesEn: text("objectives_en").notNull(),
  email: text("email").notNull(),
  phone: text("phone"),
  location: text("location"),
  linkedin: text("linkedin"),
  github: text("github"),
  msaProfile: text("msa_profile"),
  msaTitle: text("msa_title").default("Microsoft Learn Student Ambassador Senior"),
  photoUrl: text("photo_url").default("/images/profile.jpg"),
  cvFr: text("cv_fr").default(""),
  cvEn: text("cv_en").default(""),
  cvPdfUrl: text("cv_pdf_url"),
  cvPdfUrlFr: text("cv_pdf_url_fr"),
  cvPdfUrlEn: text("cv_pdf_url_en"),
  updatedAt: text("updated_at").notNull(),
});

export const projects = sqliteTable("projects", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  title: text("title").notNull(),
  shortFr: text("short_fr").notNull(),
  shortEn: text("short_en").notNull(),
  longFr: text("long_fr").notNull(),
  longEn: text("long_en").notNull(),
  chapter: text("chapter").notNull(), // africa | aviation | art | tech
  technologies: text("technologies").notNull(), // JSON array
  category: text("category").notNull(),
  dateLabel: text("date_label"),
  github: text("github"),
  live: text("live"),
  image: text("image"),
  featured: integer("featured", { mode: "boolean" }).default(false),
  isPrivate: integer("is_private", { mode: "boolean" }).default(false),
  sortOrder: integer("sort_order").default(0),
  createdAt: text("created_at").notNull(),
});

export const events = sqliteTable("events", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slug: text("slug").notNull().unique(),
  titleFr: text("title_fr").notNull(),
  titleEn: text("title_en").notNull(),
  descFr: text("desc_fr").notNull(),
  descEn: text("desc_en").notNull(),
  location: text("location"),
  startsAt: text("starts_at").notNull(),
  endsAt: text("ends_at"),
  url: text("url"),
  published: integer("published", { mode: "boolean" }).default(true),
  createdAt: text("created_at").notNull(),
});

export const appointmentSlots = sqliteTable("appointment_slots", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  startsAt: text("starts_at").notNull(),
  endsAt: text("ends_at").notNull(),
  timezone: text("timezone").default("Africa/Lome"),
  available: integer("available", { mode: "boolean" }).default(true),
  createdAt: text("created_at").notNull(),
});

export const bookings = sqliteTable("bookings", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  slotId: integer("slot_id")
    .notNull()
    .references(() => appointmentSlots.id),
  name: text("name").notNull(),
  email: text("email").notNull(),
  topic: text("topic"),
  message: text("message"),
  status: text("status").default("pending"), // pending | confirmed | cancelled
  createdAt: text("created_at").notNull(),
});

export const certifications = sqliteTable("certifications", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  titleFr: text("title_fr").notNull(),
  titleEn: text("title_en").notNull(),
  issuer: text("issuer"),
  year: text("year"),
  fileUrl: text("file_url").notNull(),
  sortOrder: integer("sort_order").default(0),
  createdAt: text("created_at").notNull(),
});

/** Highlight moments — photo gallery with bilingual titles. */
export const moments = sqliteTable("moments", {
  id: integer("id").primaryKey({ autoIncrement: true }),
  titleFr: text("title_fr").notNull(),
  titleEn: text("title_en").notNull(),
  captionFr: text("caption_fr").default(""),
  captionEn: text("caption_en").default(""),
  imageUrl: text("image_url").notNull(),
  location: text("location"),
  takenAt: text("taken_at"),
  sortOrder: integer("sort_order").default(0),
  published: integer("published", { mode: "boolean" }).default(true),
  createdAt: text("created_at").notNull(),
});
