import { Router } from "express";
import { createRegistration, getMyRegistrations, getRegistrations, updateRegistrationStatus, cancelMyRegistration } from "../controllers/registrationController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");
const volunteer = requireRole("volunteer");

router.use(requireAuth);
router.post("/", volunteer, createRegistration);
router.get("/me", volunteer, getMyRegistrations);
router.patch("/:id/cancel", volunteer, cancelMyRegistration);
router.get("/", admin, getRegistrations);
router.patch("/:id/status", admin, updateRegistrationStatus);

export default router;
