import { Router } from "express";
import * as admin from "../controllers/admin.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";
import { requireAdmin } from "../middleware/admin.middleware.js";

const router = Router();

// Every admin endpoint must pass both checks: valid login first, then admin role.
router.use(requireAuth, requireAdmin);

// Question-management routes used by the React admin dashboard.
router.get("/questions", admin.listQuestions);
router.post("/questions", admin.createQuestion);
router.patch("/questions/:id", admin.updateQuestion);
router.delete("/questions/:id", admin.deleteQuestion);
router.post("/questions/bulk", admin.bulkImportQuestions);

export default router;
