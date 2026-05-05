import { Router } from "express";
import * as admin from "../controllers/admin.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

router.use(requireAuth, requireAdmin);

router.get("/questions", admin.listQuestions);
router.post("/questions", admin.createQuestion);
router.patch("/questions/:id", admin.updateQuestion);
router.delete("/questions/:id", admin.deleteQuestion);
router.post("/questions/bulk", admin.bulkImportQuestions);

export default router;
