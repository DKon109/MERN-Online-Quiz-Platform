import mongoose from "mongoose";
import { sendSuccess, sendError } from "../utils/envelope.js";
import { shuffleArray } from "../utils/shuffle.js";
import { quizSubmitBodySchema, formatZodError } from "../validation/quizSubmit.schema.js";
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
    timeLimit: question.timeLimit ?? 30,
  };
}

/**
 * Time bonus formula (variation requirement):
 *   rawBonus = totalSecondsRemaining / totalSecondsAllotted   (0.0 – 1.0)
 *   timeBonus = min(1, rawBonus) rounded to 2 decimal places
 *
 * Each answer's secondsRemaining is clamped to its question's timeLimit so a
 * client cannot inflate the bonus by sending an out-of-range value.
 */
function calcTimeBonus(answersWithMeta) {
  let totalAllotted = 0;
  let totalRemaining = 0;

  for (const { secondsRemaining, timeLimit } of answersWithMeta) {
    const limit = Math.max(1, timeLimit ?? 30);
    const clamped = Math.min(secondsRemaining ?? 0, limit);
    totalAllotted += limit;
    totalRemaining += clamped;
  }

  if (totalAllotted === 0) return 0;
  const raw = totalRemaining / totalAllotted;
  return parseFloat(Math.min(1, raw).toFixed(2));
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

    const shuffled = shuffleArray(questions);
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

    const parsed = quizSubmitBodySchema.safeParse(req.body ?? {});
    if (!parsed.success) {
      return sendError(res, formatZodError(parsed.error), 400);
    }

    const { answers } = parsed.data;
    const questionIds = answers.map((entry) => entry.questionId);

    const questions = await Question.find({ _id: { $in: questionIds }, active: true }).lean();
    if (questions.length !== answers.length) {
      return sendError(res, "Some questions are invalid or inactive", 400);
    }

    const questionMap = new Map(questions.map((question) => [String(question._id), question]));
    const normalizedAnswers = [];
    let baseScore = 0;
    const answersWithMeta = [];

    for (const entry of answers) {
      const questionId = entry.questionId;
      const selectedAnswer = entry.selectedAnswer;
      const secondsRemaining = entry.secondsRemaining ?? 0;

      const question = questionMap.get(questionId);
      if (!question) {
        return sendError(res, "Some questionId values are invalid", 400);
      }

      const isCorrect = question.correctIndex === selectedAnswer;
      if (isCorrect) {
        baseScore += 1;
      }

      const clampedSeconds = Math.min(secondsRemaining, question.timeLimit ?? 30);

      normalizedAnswers.push({
        questionId,
        selectedAnswer,
        isCorrect,
        secondsRemaining: clampedSeconds,
      });

      answersWithMeta.push({ secondsRemaining: clampedSeconds, timeLimit: question.timeLimit ?? 30 });
    }

    const timeBonus = calcTimeBonus(answersWithMeta);
    const score = parseFloat((baseScore + timeBonus).toFixed(2));

    const saved = await Score.create({
      userId,
      baseScore,
      timeBonus,
      score,
      answers: normalizedAnswers,
    });

    return sendSuccess(res, {
      attemptId: saved._id,
      baseScore,
      timeBonus,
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
      .populate("answers.questionId", "text options")
      .lean();

    return sendSuccess(res, {
      attempts: attempts.map((attempt) => ({
        attemptId: attempt._id,
        baseScore: attempt.baseScore,
        timeBonus: attempt.timeBonus,
        score: attempt.score,
        total: attempt.answers.length,
        attemptedAt: attempt.createdAt,
        answers: attempt.answers.map((ans) => {
          const q = ans.questionId;
          const questionText = q?.text ?? "(question deleted)";
          const options = q?.options ?? [];
          return {
            questionId: q?._id ?? ans.questionId,
            questionText,
            options,
            selectedAnswer: ans.selectedAnswer,
            selectedOptionText: options[ans.selectedAnswer] ?? `Option ${ans.selectedAnswer}`,
            isCorrect: ans.isCorrect,
            secondsRemaining: ans.secondsRemaining,
          };
        }),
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
          baseScore: "$baseScore",
          timeBonus: "$timeBonus",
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
