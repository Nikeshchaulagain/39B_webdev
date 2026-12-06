import { AppError } from "../utils/AppError.js";
import { COOKIE_NAME, verifyToken } from "../utils/token.js";
import { findById } from "../models/userModel.js";

export async function requireAuth(req, res, next) {
  const token = req.cookies?.[COOKIE_NAME];
  if (!token) throw new AppError("Please log in first", 401);
  let payload;
  try {
    payload = verifyToken(token);
  } catch {
    throw new AppError("Session expired, please log in again", 401);
  }
  const user = await findById(payload.id);
  if (!user) throw new AppError("Account no longer exists", 401);
  req.user = user;
  next();
}

export function requireRole(role) {
  return (req, res, next) => {
    if (req.user.role !== role) throw new AppError("You do not have permission to do this", 403);
    next();
  };
}
