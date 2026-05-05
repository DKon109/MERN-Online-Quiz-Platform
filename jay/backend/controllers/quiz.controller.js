import { sendSuccess } from "../utils/envelope.js";

/**
 * Member B — quiz lifecycle: fetch shuffled questions, submit attempt, scoring, persist Score.
 */
export async function getQuizSession(req, res) {
  return sendSuccess(res, {
    message: "TODO: return N active questions (6–10), shuffled for this attempt",
  });
}

export async function submitQuizAttempt(req, res) {
  return sendSuccess(res, {
    message: "TODO: validate answers, compute score, save Score with answers[]",
  });
}

export async function getMyAttempts(req, res) {
  return sendSuccess(res, { message: "TODO: list current user's attempts" });
}

export async function getLeaderboard(req, res) {
  return sendSuccess(res, { message: "TODO: leaderboard (document all attempts vs best per user)" });
}
