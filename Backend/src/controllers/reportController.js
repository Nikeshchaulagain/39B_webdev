import { activityReport, dailyParticipation } from "../models/reportModel.js";

export async function getActivityReport(req, res) {
  res.json(await activityReport());
}

export async function getParticipationReport(req, res) {
  res.json(await dailyParticipation());
}
