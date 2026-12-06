import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import * as attendance from "../models/attendanceModel.js";
import { findOwner } from "../models/qrModel.js";
import { findActivity } from "../models/activityModel.js";
import { findRegistration } from "../models/registrationModel.js";

export async function scanQr(req, res) {
  const { qrValue } = req.body ?? {};
  if (typeof qrValue !== "string" || !qrValue) throw new AppError("qrValue is required", 400);
  const activityId = parseId(req.body.activityId, "activityId");

  const activity = await findActivity(activityId);
  if (!activity) throw new AppError("Activity not found", 404);
  if (["completed", "cancelled"].includes(activity.status)) {
    throw new AppError(`This activity is ${activity.status}`, 400);
  }
  const volunteer = await findOwner(qrValue);
  if (!volunteer) throw new AppError("QR code is invalid or expired", 400);
  const registration = await attendance.findApprovedRegistration(volunteer.user_id, activityId);
  if (!registration) throw new AppError("Volunteer has no approved registration for this activity", 403);

  const record = await attendance.checkIn(registration.registration_id, req.user.user_id);
  if (!record) throw new AppError("Volunteer is already marked present", 409);
  res.status(201).json({ message: "Marked present", volunteer, attendance: record });
}

export async function markManually(req, res) {
  const registrationId = parseId(req.body?.registrationId, "registrationId");
  const status = req.body.status;
  if (!["present", "absent"].includes(status)) throw new AppError("status must be present or absent", 400);
  const registration = await findRegistration(registrationId);
  if (registration?.status !== "approved") throw new AppError("Approved registration not found", 404);
  res.json(await attendance.markAttendance(registrationId, status, req.user.user_id));
}

export async function checkOut(req, res) {
  const record = await attendance.checkOut(parseId(req.params.id));
  if (!record) throw new AppError("No open check-in found", 404);
  res.json(record);
}

export async function getAttendance(req, res) {
  const { activityId } = req.query;
  res.json(await attendance.listAttendance({
    activityId: activityId ? parseId(activityId, "activityId") : null,
  }));
}
