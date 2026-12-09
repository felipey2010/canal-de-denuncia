import "dotenv/config";

import { hash } from "bcryptjs";
import pg from "pg";

const { Pool } = pg;
const { DATABASE_URL, BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, BOOTSTRAP_ADMIN_PASSWORD } = process.env;
const dryRun = process.env.BOOTSTRAP_DRY_RUN === "true";

if (!DATABASE_URL || !BOOTSTRAP_ADMIN_NAME || !BOOTSTRAP_ADMIN_EMAIL || !BOOTSTRAP_ADMIN_PASSWORD) {
  throw new Error("Configure DATABASE_URL e as variáveis BOOTSTRAP_ADMIN_* antes de executar.");
}

const strongPassword =
  BOOTSTRAP_ADMIN_PASSWORD.length >= 12 &&
  /[a-z]/.test(BOOTSTRAP_ADMIN_PASSWORD) &&
  /[A-Z]/.test(BOOTSTRAP_ADMIN_PASSWORD) &&
  /[0-9]/.test(BOOTSTRAP_ADMIN_PASSWORD) &&
  /[^A-Za-z0-9]/.test(BOOTSTRAP_ADMIN_PASSWORD);

if (!strongPassword) {
  throw new Error("BOOTSTRAP_ADMIN_PASSWORD deve ter 12 caracteres, maiúscula, minúscula, número e símbolo.");
}

const pool = new Pool({ connectionString: DATABASE_URL });
const client = await pool.connect();

try {
  await client.query("BEGIN");

  const schemaState = await client.query("SELECT to_regclass('public.admin_users') AS admin_users");
  if (!schemaState.rows[0].admin_users) {
    throw new Error('A tabela admin_users não existe. Execute o script "database/schema.sql" antes do bootstrap.');
  }

  // Compatibilidade com bancos criados antes da implementação da autenticação.
  // Estas operações são idempotentes e mantêm os dados já existentes.
  await client.query(`
    ALTER TABLE admin_users
      ADD COLUMN IF NOT EXISTS must_change_password BOOLEAN NOT NULL DEFAULT TRUE,
      ADD COLUMN IF NOT EXISTS password_changed_at TIMESTAMPTZ(3),
      ADD COLUMN IF NOT EXISTS failed_login_attempts INTEGER NOT NULL DEFAULT 0,
      ADD COLUMN IF NOT EXISTS locked_until TIMESTAMPTZ(3)
  `);

  const existing = await client.query("SELECT COUNT(*)::int AS total FROM admin_users");
  if (existing.rows[0].total > 0) {
    throw new Error("O bootstrap foi recusado porque já existe uma conta administrativa.");
  }

  const passwordHash = await hash(BOOTSTRAP_ADMIN_PASSWORD, Number(process.env.AUTH_BCRYPT_ROUNDS || 12));
  const created = await client.query(
    `INSERT INTO admin_users
      (name, email, password_hash, role, status, must_change_password)
     VALUES ($1, LOWER($2), $3, 'super_admin', 'active', TRUE)
     RETURNING id`,
    [BOOTSTRAP_ADMIN_NAME, BOOTSTRAP_ADMIN_EMAIL, passwordHash],
  );
  await client.query(
    `INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, metadata)
     VALUES ($1::uuid, 'ADMIN_BOOTSTRAPPED', 'admin_user', $2::text, '{"source":"controlled_cli"}'::jsonb)`,
    [created.rows[0].id, created.rows[0].id],
  );
  if (dryRun) {
    await client.query("ROLLBACK");
    console.log("Validação concluída com sucesso. Nenhuma alteração foi persistida (dry run).");
  } else {
    await client.query("COMMIT");
    console.log("Superadministrador inicial criado. Remova as variáveis BOOTSTRAP_ADMIN_* do ambiente.");
  }
} catch (error) {
  await client.query("ROLLBACK");
  throw error;
} finally {
  client.release();
  await pool.end();
}
