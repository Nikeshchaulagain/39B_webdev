import pool from "../config/db.js";

export async function createQrTokensTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS qr_tokens (
      qr_id SERIAL PRIMARY KEY,
      user_id INT UNIQUE NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      qr_code_value VARCHAR(100) UNIQUE NOT NULL,
      generated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      expires_at TIMESTAMPTZ NOT NULL,
      is_active BOOLEAN NOT NULL DEFAULT TRUE
    )
  `);
}

export async function findActiveByUser(userId) {
  const result = await pool.query(
    "SELECT * FROM qr_tokens WHERE user_id = $1 AND is_active AND expires_at > NOW()",
    [userId],
  );
  return result.rows[0];
}

export async function saveToken(userId, value) {
  const result = await pool.query(
    `INSERT INTO qr_tokens (user_id, qr_code_value, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '30 days')
     ON CONFLICT (user_id) DO UPDATE
       SET qr_code_value = $2, generated_at = NOW(), expires_at = NOW() + INTERVAL '30 days', is_active = TRUE
     RETURNING *`,
    [userId, value],
  );
  return result.rows[0];
}

export async function findOwner(value) {
  const result = await pool.query(
    `SELECT u.user_id, u.volunteer_id, u.first_name, u.last_name
     FROM qr_tokens q JOIN users u ON u.user_id = q.user_id
     WHERE q.qr_code_value = $1 AND q.is_active AND q.expires_at > NOW()`,
    [value],
  );
  return result.rows[0];
}
