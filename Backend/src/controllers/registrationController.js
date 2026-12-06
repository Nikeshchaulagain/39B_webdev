import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import * as registrations from "../models/registrationModel.js";

export async function createRegistration(req, res) {
  const activityId = parseId(req.body?.activityId, "activityId");
  res.status(201).json(await registrations.register(req.user.user_id, activityId));
}

export async function getMyRegistrations(req, res) {
  res.json(await registrations.historyForUser(req.user.user_id));
}

export async function getRegistrations(req, res) {
  const { status, activityId } = req.query;
  res.json({
    counts: await registrations.countByStatus(),
    registrations: await registrations.listRegistrations({
      status,
      activityId: activityId ? parseId(activityId, "activityId") : null,
    }),
  });
}

export async function updateRegistrationStatus(req, res) {
  const id = parseId(req.params.id);
  const status = req.body?.status;
  if (!["approved", "rejected"].includes(status)) {
    throw new AppError("status must be approved or rejected", 400);
  }
  res.json(await registrations.setStatus(id, status));
}

export async function cancelMyRegistration(req, res) {
  const cancelled = await registrations.cancelRegistration(parseId(req.params.id), req.user.user_id);
  if (!cancelled) throw new AppError("No registration that can be cancelled", 404);
  res.json(cancelled);
}
