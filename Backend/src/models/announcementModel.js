import pool from "../config/db.js";

export async function createAnnouncementsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS announcements (
      announcement_id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      content TEXT NOT NULL,
      created_by INT REFERENCES users(user_id) ON DELETE SET NULL,
      created_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status VARCHAR(20) NOT NULL DEFAULT 'published'
        CHECK (status IN ('draft', 'published'))
    )
  `);
}

export async function listAnnouncements(includeDrafts) {
  const result = await pool.query(
    "SELECT * FROM announcements WHERE $1 OR status = 'published' ORDER BY created_date DESC",
    [includeDrafts],
  );
  return result.rows;
}

export async function createAnnouncement({ title, content, status }, adminId) {
  const result = await pool.query(
    `INSERT INTO announcements (title, content, status, created_by)
     VALUES ($1, $2, COALESCE($3, 'published'), $4) RETURNING *`,
    [title, content, status, adminId],
  );
  return result.rows[0];
}

export async function updateAnnouncement(id, { title, content, status }) {
  const result = await pool.query(
    `UPDATE announcements SET title = COALESCE($2, title), content = COALESCE($3, content),
       status = COALESCE($4, status), updated_at = NOW()
     WHERE announcement_id = $1 RETURNING *`,
    [id, title, content, status],
  );
  return result.rows[0];
}

export async function deleteAnnouncement(id) {
  const result = await pool.query("DELETE FROM announcements WHERE announcement_id = $1", [id]);
  return result.rowCount > 0;
}
