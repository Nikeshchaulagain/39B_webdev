import pool from "../config/db.js";

export async function createActivitiesTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS activities (
      activity_id SERIAL PRIMARY KEY,
      title VARCHAR(150) NOT NULL,
      description TEXT,
      category VARCHAR(50) NOT NULL,
      activity_date DATE NOT NULL,
      start_time TIME NOT NULL,
      end_time TIME NOT NULL,
      location_name VARCHAR(150) NOT NULL,
      address VARCHAR(255),
      latitude DECIMAL(9,6) CHECK (latitude BETWEEN -90 AND 90),
      longitude DECIMAL(9,6) CHECK (longitude BETWEEN -180 AND 180),
      capacity INT NOT NULL CHECK (capacity > 0),
      status VARCHAR(20) NOT NULL DEFAULT 'upcoming'
        CHECK (status IN ('upcoming', 'ongoing', 'completed', 'cancelled')),
      created_by INT REFERENCES users(user_id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      CHECK (end_time > start_time)
    )
  `);
}

export const ACTIVITY_FIELDS = [
  "title", "description", "category", "activity_date", "start_time", "end_time",
  "location_name", "address", "latitude", "longitude", "capacity", "status",
];

const SELECT_ACTIVITY = `
  SELECT a.*,
    (SELECT COUNT(*)::int FROM registrations r
     WHERE r.activity_id = a.activity_id AND r.status = 'approved') AS registered_count
  FROM activities a`;

export async function listActivities({ search, category, status }) {
  const result = await pool.query(
    `${SELECT_ACTIVITY}
     WHERE ($1::text IS NULL OR CONCAT_WS(' ', a.title, a.location_name) ILIKE '%' || $1 || '%')
       AND ($2::text IS NULL OR a.category ILIKE $2)
       AND ($3::text IS NULL OR a.status = $3)
     ORDER BY a.activity_date, a.start_time`,
    [search || null, category || null, status || null],
  );
  return result.rows;
}

export async function listMapPoints() {
  const result = await pool.query(
    `SELECT activity_id, title, category, activity_date, location_name, latitude, longitude, status
     FROM activities
     WHERE latitude IS NOT NULL AND longitude IS NOT NULL AND status IN ('upcoming', 'ongoing')
     ORDER BY activity_date`,
  );
  return result.rows;
}

export async function findActivity(id) {
  const result = await pool.query(`${SELECT_ACTIVITY} WHERE a.activity_id = $1`, [id]);
  return result.rows[0];
}

// column names come only from ACTIVITY_FIELDS, values are always parameters
export async function createActivity(data, adminId) {
  const columns = ACTIVITY_FIELDS.filter((f) => data[f] !== undefined);
  const values = columns.map((f) => data[f]);
  columns.push("created_by");
  values.push(adminId);
  const placeholders = values.map((_, i) => `$${i + 1}`);
  const result = await pool.query(
    `INSERT INTO activities (${columns}) VALUES (${placeholders}) RETURNING *`,
    values,
  );
  return result.rows[0];
}

export async function updateActivity(id, data) {
  const columns = ACTIVITY_FIELDS.filter((f) => data[f] !== undefined);
  const sets = columns.map((f, i) => `${f} = $${i + 2}`);
  const result = await pool.query(
    `UPDATE activities SET ${sets}, updated_at = NOW() WHERE activity_id = $1 RETURNING *`,
    [id, ...columns.map((f) => data[f])],
  );
  return result.rows[0];
}

export async function deleteActivity(id) {
  const result = await pool.query("DELETE FROM activities WHERE activity_id = $1", [id]);
  return result.rowCount > 0;
}
