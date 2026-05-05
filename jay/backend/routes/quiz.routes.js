import { Router } from "express";
import rateLimit from "express-rate-limit";
import * as quiz from "../controllers/quiz.controller.js";
import { requireAuth } from "../middleware/auth.middleware.js";

const router = Router();

const quizSubmitLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 60,
  standardHeaders: true,
  legacyHeaders: false,
});

router.get("/session", requireAuth, quiz.getQuizSession);
router.post("/submit", quizSubmitLimiter, requireAuth, quiz.submitQuizAttempt);
router.get("/attempts/me", requireAuth, quiz.getMyAttempts);
router.get("/leaderboard", requireAuth, quiz.getLeaderboard);

export default router;
