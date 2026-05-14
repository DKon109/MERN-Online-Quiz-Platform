import { Router } from "express";

import { sendSuccess } from "../utils/apiResponse.js";

const router = Router();

router.get("/", (req, res) => {
  sendSuccess(res, {
    status: "ok",
    service: "quiz-game-backend"
  });
});

export default router;
