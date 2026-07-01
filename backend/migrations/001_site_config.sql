-- Create site_config table for admin-managed settings
CREATE TABLE IF NOT EXISTS site_config (
  key   TEXT PRIMARY KEY,
  value TEXT NOT NULL
);

-- Seed default marquee announcements
INSERT INTO site_config (key, value)
VALUES ('marquee_texts', '["✅ Class 10 (Gen Sci) 2026 Results Available","🔔 Subscribe for instant result alerts"]')
ON CONFLICT (key) DO NOTHING;

-- Seed default marquee style
INSERT INTO site_config (key, value)
VALUES ('marquee_style', 'scroll')
ON CONFLICT (key) DO NOTHING;

-- Seed default marquee templates
INSERT INTO site_config (key, value)
VALUES ('marquee_templates', '[{"id":"new-results","label":"New Results","texts":["✅ Class 10 (Gen Sci) 2026 Results Available!","Check your result now on ResultSahulat"]},{"id":"subscribe","label":"Subscribe Reminder","texts":["🔔 Subscribe for instant result alerts","Get notified when your result is announced"]},{"id":"maintenance","label":"Maintenance","texts":["🛠️ Site under maintenance","We''ll be back shortly"]},{"id":"holiday","label":"Holiday","texts":["🎉 Holiday Announcement","Offices will remain closed"]},{"id":"custom","label":"Custom","texts":[""]}]')
ON CONFLICT (key) DO NOTHING;
