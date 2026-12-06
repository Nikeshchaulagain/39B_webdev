import { Router } from "express";
import { scanQr, markManually, checkOut, getAttendance } from "../controllers/attendanceController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");

router.use(requireAuth, admin);
router.get("/", getAttendance);
router.post("/scan", scanQr);
router.post("/manual", markManually);
router.patch("/:id/checkout", checkOut);

export default router;
