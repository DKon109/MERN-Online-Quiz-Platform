import { Router } from "express";

import {
  bulkImportQuestions,
  createQuestion,
  deleteQuestion,
  listQuestions,
  toggleQuestionStatus,
  updateQuestion
} from "../controllers/adminQuestionController.js";

const router = Router();

// Member C Admin question endpoints. Auth middleware will be added during team integration.
router.get("/", listQuestions);
router.post("/", createQuestion);
router.post("/bulk-import", bulkImportQuestions);
router.put("/:id", updateQuestion);
router.delete("/:id", deleteQuestion);
router.patch("/:id/toggle", toggleQuestionStatus);

export default router;
