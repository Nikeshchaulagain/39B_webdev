import pool from "../config/db.js";

export async function createAttendanceTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS attendance (
      attendance_id SERIAL PRIMARY KEY,
      registration_id INT UNIQUE NOT NULL REFERENCES registrations(registration_id) ON DELETE CASCADE,
      check_in_time TIMESTAMPTZ,
      check_out_time TIMESTAMPTZ,
      status VARCHAR(20) NOT NULL CHECK (status IN ('present', 'absent')),
      marked_by INT REFERENCES users(user_id) ON DELETE SET NULL,
      created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
    )
  `);
}

export async function findApprovedRegistration(userId, activityId) {
  const result = await pool.query(
    "SELECT * FROM registrations WHERE user_id = $1 AND activity_id = $2 AND status = 'approved'",
    [userId, activityId],
  );
  return result.rows[0];
}

// returns nothing if the volunteer is already marked present
export async function checkIn(registrationId, adminId) {
  const result = await pool.query(
    `INSERT INTO attendance (registration_id, check_in_time, status, marked_by)
     VALUES ($1, NOW(), 'present', $2)
     ON CONFLICT (registration_id) DO UPDATE
       SET check_in_time = NOW(), status = 'present', marked_by = $2
       WHERE attendance.status = 'absent'
     RETURNING *`,
    [registrationId, adminId],
  );
  return result.rows[0];
}

export async function markAttendance(registrationId, status, adminId) {
  const result = await pool.query(
    `INSERT INTO attendance (registration_id, check_in_time, status, marked_by)
     VALUES ($1, CASE WHEN $2 = 'present' THEN NOW() END, $2, $3)
     ON CONFLICT (registration_id) DO UPDATE
       SET status = $2, marked_by = $3,
         check_in_time = CASE WHEN $2 = 'present' THEN COALESCE(attendance.check_in_time, NOW()) END,
         check_out_time = CASE WHEN $2 = 'present' THEN attendance.check_out_time END
     RETURNING *`,
    [registrationId, status, adminId],
  );
  return result.rows[0];
}

export async function checkOut(attendanceId) {
  const result = await pool.query(
    `UPDATE attendance SET check_out_time = NOW()
     WHERE attendance_id = $1 AND status = 'present' AND check_out_time IS NULL
     RETURNING *`,
    [attendanceId],
  );
  return result.rows[0];
}

export async function listAttendance({ activityId }) {
  const result = await pool.query(
    `SELECT t.*, u.volunteer_id, u.first_name, u.last_name, a.activity_id, a.title AS activity_title
     FROM attendance t
     JOIN registrations r ON r.registration_id = t.registration_id
     JOIN users u ON u.user_id = r.user_id
     JOIN activities a ON a.activity_id = r.activity_id
     WHERE ($1::int IS NULL OR a.activity_id = $1)
     ORDER BY t.created_at DESC`,
    [activityId || null],
  );
  return result.rows;
}

export async function volunteerStats(userId) {
  const result = await pool.query(
    `SELECT
       COUNT(r.registration_id) FILTER (WHERE r.status = 'approved')::int AS activities_joined,
       COUNT(t.attendance_id) FILTER (WHERE t.status = 'present')::int AS attended,
       COALESCE(ROUND(SUM(EXTRACT(EPOCH FROM (t.check_out_time - t.check_in_time)) / 3600), 1), 0)::float AS total_hours,
       COALESCE(ROUND(100.0 * COUNT(t.attendance_id) FILTER (WHERE t.status = 'present')
         / NULLIF(COUNT(t.attendance_id), 0)), 0)::int AS attendance_rate
     FROM registrations r
     LEFT JOIN attendance t ON t.registration_id = r.registration_id
     WHERE r.user_id = $1`,
    [userId],
  );
  return result.rows[0];
}
