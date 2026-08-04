import { mkdirSync } from "fs";
import { getClient } from "./index";

const SQL = `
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
  msa_title TEXT DEFAULT 'Microsoft Learn Student Ambassador Senior',
  photo_url TEXT DEFAULT '/images/profile.jpg',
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
  slot_id INTEGER NOT NULL REFERENCES appointment_slots(id),
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  topic TEXT,
  message TEXT,
  status TEXT DEFAULT 'pending',
  created_at TEXT NOT NULL
);
`;

async function migrate() {
  mkdirSync("data", { recursive: true });
  const client = getClient();
  await client.executeMultiple(SQL);
  console.log("Migrations applied.");
}

migrate().catch((err) => {
  console.error(err);
  process.exit(1);
});
