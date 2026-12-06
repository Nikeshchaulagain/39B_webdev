import { Router } from "express";
import { adminDashboard, volunteerDashboard } from "../controllers/dashboardController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");
const volunteer = requireRole("volunteer");

router.use(requireAuth);
router.get("/admin", admin, adminDashboard);
router.get("/volunteer", volunteer, volunteerDashboard);

export default router;
