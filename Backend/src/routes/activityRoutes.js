import { Router } from "express";
import { getActivities, getMap, getActivity, createActivity, updateActivity, removeActivity } from "../controllers/activityController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const admin = requireRole("admin");

router.get("/", getActivities);
router.get("/map", getMap);
router.get("/:id", getActivity);
router.post("/", requireAuth, admin, createActivity);
router.put("/:id", requireAuth, admin, updateActivity);
router.delete("/:id", requireAuth, admin, removeActivity);

export default router;
