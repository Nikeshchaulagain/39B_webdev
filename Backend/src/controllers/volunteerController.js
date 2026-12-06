import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import * as users from "../models/userModel.js";
import { volunteerStats } from "../models/attendanceModel.js";
import { historyForUser } from "../models/registrationModel.js";

export async function getVolunteers(req, res) {
  res.json(await users.listVolunteers(req.query));
}

export async function getVolunteer(req, res) {
  const id = parseId(req.params.id);
  const user = await users.findById(id);
  if (!user || user.role !== "volunteer") throw new AppError("Volunteer not found", 404);
  res.json({ ...user, stats: await volunteerStats(id), history: await historyForUser(id) });
}

export async function updateProfile(req, res) {
  const { firstName, lastName, phone, address } = req.body ?? {};
  for (const value of [firstName, lastName, phone, address]) {
    if (value !== undefined && typeof value !== "string") throw new AppError("Fields must be text", 400);
  }
  if (firstName !== undefined && !firstName.trim()) throw new AppError("First name cannot be empty", 400);
  res.json(await users.updateUser(req.user.user_id, { firstName, lastName, phone, address }));
}

export async function removeVolunteer(req, res) {
  if (!(await users.deleteVolunteer(parseId(req.params.id)))) throw new AppError("Volunteer not found", 404);
  res.json({ message: "Volunteer deleted" });
}
