import pool from "../config/db.js";

export async function createUsersTable() {
  await pool.query("CREATE SEQUENCE IF NOT EXISTS volunteer_id_seq");
  await pool.query(`
    CREATE TABLE IF NOT EXISTS users (
      user_id SERIAL PRIMARY KEY,
      volunteer_id VARCHAR(20) UNIQUE,
      first_name VARCHAR(60) NOT NULL,
      last_name VARCHAR(60) NOT NULL DEFAULT '',
      email VARCHAR(255) UNIQUE NOT NULL,
      password_hash TEXT NOT NULL,
      phone VARCHAR(20),
      address VARCHAR(255),
      role VARCHAR(20) NOT NULL DEFAULT 'volunteer'
        CHECK (role IN ('admin', 'volunteer')),
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function createPasswordResetsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS password_resets (
      reset_id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      token_hash TEXT UNIQUE NOT NULL,
      expires_at TIMESTAMPTZ NOT NULL,
      used BOOLEAN NOT NULL DEFAULT FALSE
    )
  `);
}

const PUBLIC_COLUMNS =
  "user_id, volunteer_id, first_name, last_name, email, phone, address, role, created_at, updated_at";

export async function findByEmail(email) {
  const result = await pool.query("SELECT * FROM users WHERE email = $1", [email]);
  return result.rows[0];
}

export async function findById(id) {
  const result = await pool.query(`SELECT ${PUBLIC_COLUMNS} FROM users WHERE user_id = $1`, [id]);
  return result.rows[0];
}

export async function createUser({ firstName, lastName, email, passwordHash, phone, address, role = "volunteer" }) {
  const result = await pool.query(
    `INSERT INTO users (volunteer_id, first_name, last_name, email, password_hash, phone, address, role)
     VALUES (
       CASE WHEN $7 = 'volunteer'
         THEN 'CVMS-' || LPAD(nextval('volunteer_id_seq')::text, 6, '0')
       END,
       $1, $2, $3, $4, $5, $6, $7)
     RETURNING ${PUBLIC_COLUMNS}`,
    [firstName, lastName, email, passwordHash, phone || null, address || null, role],
  );
  return result.rows[0];
}

export async function updateUser(id, { firstName, lastName, phone, address }) {
  const result = await pool.query(
    `UPDATE users SET
       first_name = COALESCE($2, first_name),
       last_name = COALESCE($3, last_name),
       phone = COALESCE($4, phone),
       address = COALESCE($5, address),
       updated_at = NOW()
     WHERE user_id = $1
     RETURNING ${PUBLIC_COLUMNS}`,
    [id, firstName, lastName, phone, address],
  );
  return result.rows[0];
}

export async function listVolunteers({ search, location }) {
  const result = await pool.query(
    `SELECT u.user_id, u.volunteer_id, u.first_name, u.last_name, u.email, u.phone, u.address, u.created_at,
       COUNT(r.registration_id) FILTER (WHERE r.status = 'approved')::int AS activities_joined
     FROM users u
     LEFT JOIN registrations r ON r.user_id = u.user_id
     WHERE u.role = 'volunteer'
       AND ($1::text IS NULL OR CONCAT_WS(' ', u.first_name, u.last_name, u.email, u.phone, u.volunteer_id) ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR u.address ILIKE '%' || $2 || '%')
     GROUP BY u.user_id
     ORDER BY u.user_id`,
    [search || null, location || null],
  );
  return result.rows;
}

export async function deleteVolunteer(id) {
  const result = await pool.query("DELETE FROM users WHERE user_id = $1 AND role = 'volunteer'", [id]);
  return result.rowCount > 0;
}

export async function saveResetToken(userId, tokenHash) {
  await pool.query("UPDATE password_resets SET used = TRUE WHERE user_id = $1", [userId]);
  await pool.query(
    `INSERT INTO password_resets (user_id, token_hash, expires_at)
     VALUES ($1, $2, NOW() + INTERVAL '30 minutes')`,
    [userId, tokenHash],
  );
}

// marks the token as used and changes the password in one statement
export async function resetPasswordWithToken(tokenHash, passwordHash) {
  const result = await pool.query(
    `WITH token AS (
       UPDATE password_resets SET used = TRUE
       WHERE token_hash = $1 AND used = FALSE AND expires_at > NOW()
       RETURNING user_id
     )
     UPDATE users SET password_hash = $2, updated_at = NOW()
     FROM token WHERE users.user_id = token.user_id`,
    [tokenHash, passwordHash],
  );
  return result.rowCount > 0;
}
