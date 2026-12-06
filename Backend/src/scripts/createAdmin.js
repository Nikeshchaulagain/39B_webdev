import bcrypt from "bcryptjs";
import pool from "../config/db.js";
import { initDb } from "../config/initDb.js";
import { createUser, findByEmail } from "../models/userModel.js";
import { validateRegister } from "../utils/validator.js";

// usage: npm run create-admin -- "Full Name" admin@example.com password123
const [fullName, rawEmail, password] = process.argv.slice(2);
try {
  const email = rawEmail?.trim().toLowerCase();
  const error = validateRegister({ fullName, email, password });
  if (error) throw new Error(error);
  await initDb();
  if (await findByEmail(email)) throw new Error("Email already registered");
  const [firstName, ...rest] = fullName.trim().split(/\s+/);
  await createUser({
    firstName,
    lastName: rest.join(" "),
    email,
    passwordHash: await bcrypt.hash(password, 10),
    role: "admin",
  });
  console.log(`Admin ${email} created`);
} catch (error) {
  console.error(error.message);
  process.exitCode = 1;
} finally {
  await pool.end();
}
