import mongoose from "mongoose";
import { sendSuccess, sendError } from "../utils/envelope.js";
import { Question } from "../models/Question.js";
import { Score } from "../models/Score.js";

const QUIZ_MIN_QUESTIONS = 6;
const QUIZ_MAX_QUESTIONS = 10;

function getUserId(req) {
  return req.user?.id || req.user?._id || null;
}

function sanitizeQuestion(question) {
  return {
    id: question._id,
    text: question.text,
    options: question.options,
  };
}

/**
 * Member B — quiz lifecycle: fetch shuffled questions, submit attempt, scoring, persist Score.
 */
export async function getQuizSession(req, res) {
  try {
    const questions = await Question.find({ active: true }).lean();
    if (questions.length < QUIZ_MIN_QUESTIONS) {
      return sendError(res, `Not enough active questions. Need at least ${QUIZ_MIN_QUESTIONS}.`, 400);
    }

    const shuffled = [...questions].sort(() => Math.random() - 0.5);
    const count = Math.min(QUIZ_MAX_QUESTIONS, shuffled.length);
    const selected = shuffled.slice(0, count).map(sanitizeQuestion);

    return sendSuccess(res, {
      count: selected.length,
      questions: selected,
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
}

export async function submitQuizAttempt(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return sendError(res, "Invalid authenticated user payload", 401);
    }

    const { answers } = req.body ?? {};
    if (!Array.isArray(answers) || answers.length === 0) {
      return sendError(res, "answers must be a non-empty array", 400);
    }

    const questionIds = [...new Set(answers.map((entry) => entry?.questionId).filter(Boolean))];
    if (questionIds.length !== answers.length) {
      return sendError(res, "Duplicate or invalid questionId in answers", 400);
    }

    const questions = await Question.find({ _id: { $in: questionIds }, active: true }).lean();
    if (questions.length !== answers.length) {
      return sendError(res, "Some questions are invalid or inactive", 400);
    }

    const questionMap = new Map(questions.map((question) => [String(question._id), question]));
    const normalizedAnswers = [];
    let score = 0;

    for (const entry of answers) {
      const questionId = String(entry.questionId);
      const selectedAnswer = Number(entry.selectedAnswer);
      if (!Number.isInteger(selectedAnswer) || selectedAnswer < 0 || selectedAnswer > 3) {
        return sendError(res, "selectedAnswer must be an integer between 0 and 3", 400);
      }

      const question = questionMap.get(questionId);
      if (!question) {
        return sendError(res, "Some questionId values are invalid", 400);
      }

      const isCorrect = question.correctIndex === selectedAnswer;
      if (isCorrect) {
        score += 1;
      }

      normalizedAnswers.push({
        questionId,
        selectedAnswer,
        isCorrect,
      });
    }

    const saved = await Score.create({
      userId,
      score,
      answers: normalizedAnswers,
    });

    return sendSuccess(res, {
      attemptId: saved._id,
      score,
      total: normalizedAnswers.length,
      answers: normalizedAnswers,
      attemptedAt: saved.createdAt,
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
}

export async function getMyAttempts(req, res) {
  try {
    const userId = getUserId(req);
    if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
      return sendError(res, "Invalid authenticated user payload", 401);
    }

    const attempts = await Score.find({ userId })
      .sort({ createdAt: -1 })
      .lean();

    return sendSuccess(res, {
      attempts: attempts.map((attempt) => ({
        attemptId: attempt._id,
        score: attempt.score,
        total: attempt.answers.length,
        attemptedAt: attempt.createdAt,
      })),
    });
  } catch (error) {
    return sendError(res, error, 500);
  }
}

export async function getLeaderboard(req, res) {
  try {
    const leaderboard = await Score.aggregate([
      {
        $lookup: {
          from: "users",
          localField: "userId",
          foreignField: "_id",
          as: "user",
        },
      },
      { $unwind: "$user" },
      {
        $project: {
          _id: 0,
          attemptId: "$_id",
          userId: "$userId",
          username: "$user.username",
          score: "$score",
          total: { $size: "$answers" },
          attemptedAt: "$createdAt",
        },
      },
      { $sort: { score: -1, attemptedAt: 1 } },
      { $limit: 20 },
    ]);

    return sendSuccess(res, { leaderboard });
  } catch (error) {
    return sendError(res, error, 500);
  }
}
