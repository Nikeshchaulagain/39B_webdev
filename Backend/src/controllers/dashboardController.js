import { adminSummary, dailyParticipation } from "../models/reportModel.js";
import { listActivities } from "../models/activityModel.js";
import { listAttendance, volunteerStats } from "../models/attendanceModel.js";
import { historyForUser } from "../models/registrationModel.js";
import { listAnnouncements } from "../models/announcementModel.js";

export async function adminDashboard(req, res) {
  res.json({
    summary: await adminSummary(),
    participation: await dailyParticipation(),
    upcomingActivities: (await listActivities({ status: "upcoming" })).slice(0, 5),
    recentAttendance: (await listAttendance({})).slice(0, 5),
  });
}

export async function volunteerDashboard(req, res) {
  res.json({
    volunteer: req.user,
    stats: await volunteerStats(req.user.user_id),
    history: await historyForUser(req.user.user_id),
    announcements: (await listAnnouncements(false)).slice(0, 5),
  });
}
