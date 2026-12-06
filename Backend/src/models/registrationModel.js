import pool from "../config/db.js";
import { AppError } from "../utils/AppError.js";

export async function createRegistrationsTable() {
  await pool.query(`
    CREATE TABLE IF NOT EXISTS registrations (
      registration_id SERIAL PRIMARY KEY,
      user_id INT NOT NULL REFERENCES users(user_id) ON DELETE CASCADE,
      activity_id INT NOT NULL REFERENCES activities(activity_id) ON DELETE CASCADE,
      registration_date TIMESTAMPTZ NOT NULL DEFAULT NOW(),
      status VARCHAR(20) NOT NULL DEFAULT 'pending'
        CHECK (status IN ('pending', 'approved', 'rejected', 'cancelled')),
      UNIQUE (user_id, activity_id)
    )
  `);
}

// locks the activity row so two requests cannot take the last slot together
async function withActivityLock(activityId, work) {
  const client = await pool.connect();
  try {
    await client.query("BEGIN");
    const activity = (
      await client.query("SELECT * FROM activities WHERE activity_id = $1 FOR UPDATE", [activityId])
    ).rows[0];
    if (!activity) throw new AppError("Activity not found", 404);
    const { count } = (
      await client.query(
        "SELECT COUNT(*)::int AS count FROM registrations WHERE activity_id = $1 AND status = 'approved'",
        [activityId],
      )
    ).rows[0];
    const result = await work(client, activity, count >= activity.capacity);
    await client.query("COMMIT");
    return result;
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
}

export function register(userId, activityId) {
  return withActivityLock(activityId, async (client, activity, isFull) => {
    if (!["upcoming", "ongoing"].includes(activity.status)) {
      throw new AppError("This activity is not open for registration", 400);
    }
    if (isFull) throw new AppError("This activity is full", 409);
    const result = await client.query(
      `INSERT INTO registrations (user_id, activity_id) VALUES ($1, $2)
       ON CONFLICT (user_id, activity_id) DO UPDATE
         SET status = 'pending', registration_date = NOW()
         WHERE registrations.status = 'cancelled'
       RETURNING *`,
      [userId, activityId],
    );
    if (!result.rows[0]) throw new AppError("You have already registered for this activity", 409);
    return result.rows[0];
  });
}

export async function setStatus(registrationId, status) {
  const registration = await findRegistration(registrationId);
  if (!registration) throw new AppError("Registration not found", 404);
  return withActivityLock(registration.activity_id, async (client, activity, isFull) => {
    const current = (
      await client.query("SELECT status FROM registrations WHERE registration_id = $1 FOR UPDATE", [registrationId])
    ).rows[0];
    if (current.status === "cancelled") throw new AppError("This registration was cancelled", 400);
    if (status === "approved" && current.status !== "approved" && isFull) {
      throw new AppError("This activity is full", 409);
    }
    const result = await client.query(
      "UPDATE registrations SET status = $2 WHERE registration_id = $1 RETURNING *",
      [registrationId, status],
    );
    return result.rows[0];
  });
}

export async function findRegistration(id) {
  const result = await pool.query("SELECT * FROM registrations WHERE registration_id = $1", [id]);
  return result.rows[0];
}

export async function cancelRegistration(registrationId, userId) {
  const result = await pool.query(
    `UPDATE registrations SET status = 'cancelled'
     WHERE registration_id = $1 AND user_id = $2 AND status IN ('pending', 'approved')
       AND NOT EXISTS (SELECT 1 FROM attendance WHERE registration_id = $1)
     RETURNING *`,
    [registrationId, userId],
  );
  return result.rows[0];
}

export async function listRegistrations({ status, activityId }) {
  const result = await pool.query(
    `SELECT r.*, u.volunteer_id, u.first_name, u.last_name, u.email, u.phone,
       a.title AS activity_title, a.location_name
     FROM registrations r
     JOIN users u ON u.user_id = r.user_id
     JOIN activities a ON a.activity_id = r.activity_id
     WHERE ($1::text IS NULL OR r.status = $1)
       AND ($2::int IS NULL OR r.activity_id = $2)
     ORDER BY r.registration_date DESC`,
    [status || null, activityId || null],
  );
  return result.rows;
}

export async function countByStatus() {
  const result = await pool.query(
    `SELECT COUNT(*) FILTER (WHERE status = 'pending')::int AS pending,
       COUNT(*) FILTER (WHERE status = 'approved')::int AS approved,
       COUNT(*) FILTER (WHERE status = 'rejected')::int AS rejected
     FROM registrations`,
  );
  return result.rows[0];
}

export async function historyForUser(userId) {
  const result = await pool.query(
    `SELECT r.registration_id, r.status, r.registration_date,
       a.activity_id, a.title, a.category, a.activity_date, a.location_name,
       t.status AS attendance_status, t.check_in_time, t.check_out_time
     FROM registrations r
     JOIN activities a ON a.activity_id = r.activity_id
     LEFT JOIN attendance t ON t.registration_id = r.registration_id
     WHERE r.user_id = $1
     ORDER BY a.activity_date DESC`,
    [userId],
  );
  return result.rows;
}
