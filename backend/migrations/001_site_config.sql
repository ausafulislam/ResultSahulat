-- Create site_config table for admin-managed settings
CREATE TABLE IF NOT EXISTS site_config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Seed default marquee announcements
INSERT INTO site_config (key, value)
VALUES ('marquee_texts', '["✅ BSEK Class 9 & 10 results available now","🔔 Subscribe to notifications for instant result alerts"]')
ON CONFLICT (key) DO NOTHING;
