import { ensureDatabase, testConnection } from "./db.js";
import { createUsersTable, createPasswordResetsTable } from "../models/userModel.js";
import { createActivitiesTable } from "../models/activityModel.js";
import { createRegistrationsTable } from "../models/registrationModel.js";
import { createAttendanceTable } from "../models/attendanceModel.js";
import { createAnnouncementsTable } from "../models/announcementModel.js";
import { createQrTokensTable } from "../models/qrModel.js";

export async function initDb() {
  await ensureDatabase();
  await testConnection();
  await createUsersTable();
  await createPasswordResetsTable();
  await createActivitiesTable();
  await createRegistrationsTable();
  await createAttendanceTable();
  await createAnnouncementsTable();
  await createQrTokensTable();
}
