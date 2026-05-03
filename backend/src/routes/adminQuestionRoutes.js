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

router.get("/", listQuestions);
router.post("/", createQuestion);
router.post("/bulk-import", bulkImportQuestions);
router.put("/:id", updateQuestion);
router.delete("/:id", deleteQuestion);
router.patch("/:id/toggle", toggleQuestionStatus);

export default router;
