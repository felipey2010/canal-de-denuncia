-- Complementa a Ouvidoria com atendimento, resposta e observações internas.
-- Execute com: npx prisma db execute --file database/ouvidoria-management.sql

BEGIN;

ALTER TABLE ouvidoria_manifestations
  ADD COLUMN IF NOT EXISTS assigned_admin_id UUID,
  ADD COLUMN IF NOT EXISTS response TEXT,
  ADD COLUMN IF NOT EXISTS internal_notes TEXT,
  ADD COLUMN IF NOT EXISTS responded_at TIMESTAMPTZ(3),
  ADD COLUMN IF NOT EXISTS archived_at TIMESTAMPTZ(3);

DO $$ BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_constraint
    WHERE conname = 'ouvidoria_manifestations_assigned_admin_id_fkey'
  ) THEN
    ALTER TABLE ouvidoria_manifestations
      ADD CONSTRAINT ouvidoria_manifestations_assigned_admin_id_fkey
      FOREIGN KEY (assigned_admin_id) REFERENCES admin_users(id);
  END IF;
END $$;

CREATE INDEX IF NOT EXISTS ouvidoria_manifestations_assigned_admin_id_idx
  ON ouvidoria_manifestations(assigned_admin_id);

COMMIT;
