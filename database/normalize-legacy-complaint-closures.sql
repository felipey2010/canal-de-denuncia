-- Execute uma única vez ao implantar a funcionalidade de encerramento definitivo.
-- Antes desta alteração, os status "concluded" e "archived" preenchiam closed_at
-- automaticamente, embora não existisse uma ação explícita de encerramento.

BEGIN;

UPDATE complaints
SET closed_at = NULL
WHERE closed_at IS NOT NULL
  AND status IN ('concluded', 'archived');

COMMIT;
