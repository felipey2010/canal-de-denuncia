-- Voz Segura - tabela independente para manifestações da Ouvidoria
-- Execute com: psql "$DATABASE_URL" -f database/ouvidoria.sql

BEGIN;

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS ouvidoria_manifestations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  protocol VARCHAR(32) NOT NULL UNIQUE,
  type VARCHAR(32) NOT NULL,
  is_anonymous BOOLEAN NOT NULL DEFAULT FALSE,
  name VARCHAR(160),
  email VARCHAR(255),
  phone VARCHAR(32),
  subject VARCHAR(160) NOT NULL,
  message TEXT NOT NULL,
  status VARCHAR(32) NOT NULL DEFAULT 'received',
  assigned_admin_id UUID REFERENCES admin_users(id),
  response TEXT,
  internal_notes TEXT,
  responded_at TIMESTAMPTZ(3),
  archived_at TIMESTAMPTZ(3),
  consent_at TIMESTAMPTZ(3) NOT NULL,
  created_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT ouvidoria_type_check CHECK (
    type IN ('compliment', 'complaint', 'suggestion', 'request')
  ),
  CONSTRAINT ouvidoria_status_check CHECK (
    status IN ('received', 'in_analysis', 'answered', 'archived')
  ),
  CONSTRAINT ouvidoria_identity_check CHECK (
    (is_anonymous AND name IS NULL AND email IS NULL AND phone IS NULL)
    OR
    (NOT is_anonymous AND name IS NOT NULL AND email IS NOT NULL)
  ),
  CONSTRAINT ouvidoria_message_length_check CHECK (char_length(message) BETWEEN 20 AND 5000)
);

CREATE INDEX IF NOT EXISTS ouvidoria_manifestations_status_created_at_idx
  ON ouvidoria_manifestations(status, created_at DESC);
CREATE INDEX IF NOT EXISTS ouvidoria_manifestations_type_idx
  ON ouvidoria_manifestations(type);
CREATE INDEX IF NOT EXISTS ouvidoria_manifestations_assigned_admin_id_idx
  ON ouvidoria_manifestations(assigned_admin_id);

CREATE OR REPLACE FUNCTION set_ouvidoria_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = CURRENT_TIMESTAMP;
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DO $$ BEGIN
  IF NOT EXISTS (SELECT 1 FROM pg_trigger WHERE tgname = 'ouvidoria_manifestations_set_updated_at') THEN
    CREATE TRIGGER ouvidoria_manifestations_set_updated_at
      BEFORE UPDATE ON ouvidoria_manifestations
      FOR EACH ROW EXECUTE FUNCTION set_ouvidoria_updated_at();
  END IF;
END $$;

COMMIT;
