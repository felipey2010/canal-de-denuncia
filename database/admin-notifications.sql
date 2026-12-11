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

CREATE INDEX IF NOT EXISTS admin_notifications_admin_read_created_idx
  ON admin_notifications(admin_id, read_at, created_at DESC);
CREATE INDEX IF NOT EXISTS admin_notifications_entity_idx
  ON admin_notifications(entity_type, entity_id);

COMMIT;
