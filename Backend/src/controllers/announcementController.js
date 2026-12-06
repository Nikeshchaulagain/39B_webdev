import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import { validateAnnouncement } from "../utils/validator.js";
import * as announcements from "../models/announcementModel.js";

export async function getAnnouncements(req, res) {
  res.json(await announcements.listAnnouncements(req.user.role === "admin"));
}

export async function createAnnouncement(req, res) {
  const error = validateAnnouncement(req.body);
  if (error) throw new AppError(error, 400);
  res.status(201).json(await announcements.createAnnouncement(req.body, req.user.user_id));
}

export async function updateAnnouncement(req, res) {
  const id = parseId(req.params.id);
  const error = validateAnnouncement(req.body, true);
  if (error) throw new AppError(error, 400);
  const updated = await announcements.updateAnnouncement(id, req.body ?? {});
  if (!updated) throw new AppError("Announcement not found", 404);
  res.json(updated);
}

export async function removeAnnouncement(req, res) {
  if (!(await announcements.deleteAnnouncement(parseId(req.params.id)))) {
    throw new AppError("Announcement not found", 404);
  }
  res.json({ message: "Announcement deleted" });
}
