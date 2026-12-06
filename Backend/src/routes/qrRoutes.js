import { Router } from "express";
import { getMyQr, regenerateQr } from "../controllers/qrController.js";
import { requireAuth, requireRole } from "../middleware/auth.js";

const router = Router();
const volunteer = requireRole("volunteer");

router.use(requireAuth, volunteer);
router.get("/me", getMyQr);
router.post("/me/regenerate", regenerateQr);

export default router;
