import pool from "../config/db.js";
try {
  await pool.query(
    "DROP TABLE IF EXISTS attendance, registrations, announcements, qr_tokens, password_resets, activities, users CASCADE",
  );
  await pool.query("DROP SEQUENCE IF EXISTS volunteer_id_seq");
  console.log("All tables dropped. Restart the server to create them again.");
} finally {
  await pool.end();
}
