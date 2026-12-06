import { Router } from "express";
import { getAnnouncements, createAnnouncement, updateAnnouncement, removeAnnouncement } from "../controllers/announcementController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");

router.use(requireAuth);
router.get("/", getAnnouncements);
router.post("/", admin, createAnnouncement);
router.put("/:id", admin, updateAnnouncement);
router.delete("/:id", admin, removeAnnouncement);

export default router;
