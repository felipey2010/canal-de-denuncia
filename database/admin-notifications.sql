-- Notificações internas e rastreamento do envio por e-mail.
-- Execute com: npx prisma db execute --file database/admin-notifications.sql

BEGIN;

CREATE TABLE IF NOT EXISTS admin_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  admin_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  type VARCHAR(80) NOT NULL,
  title VARCHAR(180) NOT NULL,
  message TEXT NOT NULL,
  href VARCHAR(512),
  entity_type VARCHAR(80),
  entity_id VARCHAR(120),
  read_at TIMESTAMPTZ(3),
  emailed_at TIMESTAMPTZ(3),
  email_error TEXT,
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS notification_email_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  notification_id UUID NOT NULL UNIQUE REFERENCES admin_notifications(id) ON DELETE CASCADE,
  admin_id UUID NOT NULL REFERENCES admin_users(id) ON DELETE CASCADE,
  payload JSONB NOT NULL,
  status VARCHAR(24) NOT NULL DEFAULT 'pending',
  attempts INTEGER NOT NULL DEFAULT 0,
  max_attempts INTEGER NOT NULL DEFAULT 5,
  next_attempt_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  locked_at TIMESTAMPTZ(3),
  lock_token UUID,
  last_error TEXT,
  sent_at TIMESTAMPTZ(3),
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX IF NOT EXISTS admin_notifications_admin_read_created_idx
  ON admin_notifications(admin_id, read_at, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_notifications_admin_created_idx
  ON admin_notifications(admin_id, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_notifications_entity_idx
  ON admin_notifications(entity_type, entity_id);
CREATE INDEX IF NOT EXISTS admin_notifications_unread_idx
  ON admin_notifications(admin_id, created_at DESC) WHERE read_at IS NULL;
CREATE INDEX IF NOT EXISTS notification_email_jobs_status_next_idx
  ON notification_email_jobs(status, next_attempt_at);
CREATE INDEX IF NOT EXISTS notification_email_jobs_admin_created_idx
  ON notification_email_jobs(admin_id, created_at DESC);

COMMIT;
