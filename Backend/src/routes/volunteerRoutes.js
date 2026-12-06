import { Router } from "express";
import { getVolunteers, getVolunteer, updateProfile, removeVolunteer } from "../controllers/volunteerController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");

router.use(requireAuth);
router.put("/me", updateProfile);
router.get("/", admin, getVolunteers);
router.get("/:id", admin, getVolunteer);
router.delete("/:id", admin, removeVolunteer);

export default router;
