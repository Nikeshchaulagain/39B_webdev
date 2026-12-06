import bcrypt from "bcryptjs";
import { AppError } from "../utils/AppError.js";
import { validateRegister, validateLogin, validatePassword } from "../utils/validator.js";
import { signToken, COOKIE_NAME, cookieOptions, clearCookieOptions } from "../utils/token.js";
import { randomToken, sha256 } from "../utils/hash.js";
import * as users from "../models/userModel.js";

// public sign up always creates a volunteer; admins are made with "npm run create-admin"
export async function register(req, res) {
  const error = validateRegister(req.body);
  if (error) throw new AppError(error, 400);

  const { fullName, password, phone, address } = req.body;
  const email = req.body.email.trim().toLowerCase();
  if (await users.findByEmail(email)) throw new AppError("Email already registered", 409);

  const [firstName, ...rest] = fullName.trim().split(/\s+/);
  const user = await users.createUser({
    firstName,
    lastName: rest.join(" "),
    email,
    passwordHash: await bcrypt.hash(password, 10),
    phone,
    address,
  });
  res.status(201).json({ message: "Registered successfully", user });
}

export async function login(req, res) {
  const error = validateLogin(req.body);
  if (error) throw new AppError(error, 400);

  const user = await users.findByEmail(req.body.email.trim().toLowerCase());
  const matches = user ? await bcrypt.compare(req.body.password, user.password_hash) : false;
  if (!matches) throw new AppError("Invalid email or password", 401);

  const options = req.body.rememberMe
    ? { ...cookieOptions, maxAge: 7 * 24 * 60 * 60 * 1000 }
    : cookieOptions;
  res.cookie(COOKIE_NAME, signToken(user.user_id, req.body.rememberMe ? "7d" : undefined), options);
  const { password_hash, ...safeUser } = user;
  res.json({ message: "Logged in successfully", user: safeUser });
}

export function logout(req, res) {
  res.clearCookie(COOKIE_NAME, clearCookieOptions);
  res.json({ message: "Logged out" });
}

export function me(req, res) {
  res.json(req.user);
}

export async function forgotPassword(req, res) {
  const email = typeof req.body?.email === "string" ? req.body.email.trim().toLowerCase() : "";
  if (!email) throw new AppError("Email is required", 400);

  const user = await users.findByEmail(email);
  if (user) {
    const token = randomToken();
    await users.saveResetToken(user.user_id, sha256(token));
    // no email service yet: the link is printed in the terminal during development
    if (process.env.NODE_ENV !== "production") {
      console.log(`Password reset link: ${process.env.CLIENT_URL}/reset-password?token=${token}`);
    }
  }
  res.json({ message: "If that email is registered, a reset link has been sent" });
}

export async function resetPassword(req, res) {
  const { token, password } = req.body ?? {};
  if (typeof token !== "string" || !token) throw new AppError("Reset token is required", 400);
  const error = validatePassword(password);
  if (error) throw new AppError(error, 400);

  const changed = await users.resetPasswordWithToken(sha256(token), await bcrypt.hash(password, 10));
  if (!changed) throw new AppError("Reset link is invalid or expired", 400);
  res.json({ message: "Password updated, you can log in now" });
}
