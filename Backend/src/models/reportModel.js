import pool from "../config/db.js";

export async function adminSummary() {
  const result = await pool.query(
    `SELECT
       (SELECT COUNT(*)::int FROM users WHERE role = 'volunteer') AS total_volunteers,
       (SELECT COUNT(*)::int FROM activities WHERE status IN ('upcoming', 'ongoing')) AS active_activities,
       (SELECT COUNT(*)::int FROM attendance WHERE status = 'present' AND check_in_time::date = CURRENT_DATE) AS todays_attendance,
       (SELECT COUNT(*)::int FROM registrations WHERE status = 'pending') AS pending_registrations`,
  );
  return result.rows[0];
}

export async function activityReport() {
  const result = await pool.query(
    `SELECT a.activity_id, a.title, a.category, a.activity_date, a.status, a.capacity,
       COUNT(r.registration_id) FILTER (WHERE r.status = 'approved')::int AS registered,
       COUNT(t.attendance_id) FILTER (WHERE t.status = 'present')::int AS present,
       COUNT(t.attendance_id) FILTER (WHERE t.status = 'absent')::int AS absent
     FROM activities a
     LEFT JOIN registrations r ON r.activity_id = a.activity_id
     LEFT JOIN attendance t ON t.registration_id = r.registration_id
     GROUP BY a.activity_id
     ORDER BY a.activity_date DESC`,
  );
  return result.rows;
}

export async function dailyParticipation() {
  const result = await pool.query(
    `SELECT d::date AS day,
       COUNT(t.attendance_id) FILTER (WHERE t.status = 'present')::int AS present,
       COUNT(t.attendance_id) FILTER (WHERE t.status = 'absent')::int AS absent
     FROM generate_series(CURRENT_DATE - 6, CURRENT_DATE, INTERVAL '1 day') d
     LEFT JOIN attendance t ON t.created_at::date = d::date
     GROUP BY d ORDER BY d`,
  );
  return result.rows;
}
