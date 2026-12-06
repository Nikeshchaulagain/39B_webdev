import { Router } from "express";
import { getActivityReport, getParticipationReport } from "../controllers/reportController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");

router.use(requireAuth, admin);
router.get("/activities", getActivityReport);
router.get("/participation", getParticipationReport);

export default router;
