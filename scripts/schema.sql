-- ═══════════════════════════════════════════════════════════════
-- ResultSahulat Admin Panel — Database Schema
-- ═══════════════════════════════════════════════════════════════
-- SAFE TO RUN MULTIPLE TIMES:
--   CREATE TABLE IF NOT EXISTS → won't overwrite existing tables
--   ADD COLUMN IF NOT EXISTS   → won't re-add existing columns
--   CREATE INDEX IF NOT EXISTS → won't recreate existing indexes
-- ═══════════════════════════════════════════════════════════════

-- 1. Push subscriptions — add new columns to existing table
ALTER TABLE push_subscriptions
  ADD COLUMN IF NOT EXISTS status VARCHAR(20) DEFAULT 'active',
  ADD COLUMN IF NOT EXISTS created_at TIMESTAMPTZ DEFAULT NOW(),
  ADD COLUMN IF NOT EXISTS last_failed_at TIMESTAMPTZ;

CREATE INDEX IF NOT EXISTS idx_push_status ON push_subscriptions (status);
CREATE INDEX IF NOT EXISTS idx_push_created_at ON push_subscriptions (created_at DESC);

-- 2. Admin users — stores bcrypt-hashed passwords
CREATE TABLE IF NOT EXISTS admin_users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) UNIQUE NOT NULL,
  password_hash TEXT NOT NULL,
  role VARCHAR(20) NOT NULL DEFAULT 'admin',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. Notification log — history of all broadcast notifications
CREATE TABLE IF NOT EXISTS notification_log (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  body TEXT NOT NULL,
  sent_count INTEGER NOT NULL DEFAULT 0,
  failed_count INTEGER NOT NULL DEFAULT 0,
  cleaned_count INTEGER NOT NULL DEFAULT 0,
  sent_by VARCHAR(100) NOT NULL DEFAULT 'admin',
  sent_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_notification_sent_at ON notification_log (sent_at DESC);

-- 4. Admin activity log — audit trail for all admin actions
CREATE TABLE IF NOT EXISTS admin_activity (
  id SERIAL PRIMARY KEY,
  username VARCHAR(100) NOT NULL,
  action VARCHAR(50) NOT NULL,
  details JSONB,
  ip_address VARCHAR(45),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_activity_created_at ON admin_activity (created_at DESC);
CREATE INDEX IF NOT EXISTS idx_activity_action ON admin_activity (action);
