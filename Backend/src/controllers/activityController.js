import { AppError } from "../utils/AppError.js";
import { parseId } from "../utils/parseId.js";
import { validateActivity } from "../utils/validator.js";
import * as activities from "../models/activityModel.js";

export async function getActivities(req, res) {
  res.json(await activities.listActivities(req.query));
}

export async function getMap(req, res) {
  res.json(await activities.listMapPoints());
}

export async function getActivity(req, res) {
  const activity = await activities.findActivity(parseId(req.params.id));
  if (!activity) throw new AppError("Activity not found", 404);
  res.json(activity);
}

export async function createActivity(req, res) {
  const error = validateActivity(req.body);
  if (error) throw new AppError(error, 400);
  res.status(201).json(await activities.createActivity(req.body, req.user.user_id));
}

export async function updateActivity(req, res) {
  const id = parseId(req.params.id);
  const error = validateActivity(req.body, true);
  if (error) throw new AppError(error, 400);
  if (!activities.ACTIVITY_FIELDS.some((f) => req.body?.[f] !== undefined)) {
    throw new AppError("Nothing to update", 400);
  }
  const current = await activities.findActivity(id);
  if (!current) throw new AppError("Activity not found", 404);
  if (req.body.capacity < current.registered_count) {
    throw new AppError("capacity cannot be lower than the approved volunteers", 400);
  }
  res.json(await activities.updateActivity(id, req.body));
}

export async function removeActivity(req, res) {
  if (!(await activities.deleteActivity(parseId(req.params.id)))) throw new AppError("Activity not found", 404);
  res.json({ message: "Activity deleted" });
}
