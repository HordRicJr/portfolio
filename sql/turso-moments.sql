-- Moments forts (highlights gallery)
CREATE TABLE IF NOT EXISTS moments (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  title_fr TEXT NOT NULL,
  title_en TEXT NOT NULL,
  caption_fr TEXT DEFAULT '',
  caption_en TEXT DEFAULT '',
  image_url TEXT NOT NULL,
  location TEXT,
  taken_at TEXT,
  sort_order INTEGER DEFAULT 0,
  published INTEGER DEFAULT 1,
  created_at TEXT NOT NULL
);
