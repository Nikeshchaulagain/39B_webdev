import pool from "../config/db.js";
try {
  const result = await pool.query(
    "SELECT user_id, volunteer_id, first_name, last_name, email, role, created_at FROM users ORDER BY user_id",
  );
  console.table(result.rows);
} finally {
  await pool.end();
}
