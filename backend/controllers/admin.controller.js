import { sendSuccess, sendError } from "../utils/envelope.js";
import { Question } from "../models/Question.js";

/**
 * List all questions for admin (including inactive).
 */
export async function listQuestions(req, res) {
  try {
    const questions = await Question.find().sort({ createdAt: -1 });
    return sendSuccess(res, questions);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
}

/**
 * Create a new question.
 */
export async function createQuestion(req, res) {
  try {
    const question = await Question.create(req.body);
    return sendSuccess(res, question, 201);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((item) => item.message);
      return sendError(res, messages.join("; "), 400);
    }
    return sendError(res, error.message, 500);
  }
}

/**
 * Update an existing question.
 */
export async function updateQuestion(req, res) {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!question) {
      return sendError(res, "Question not found", 404);
    }
    return sendSuccess(res, question);
  } catch (error) {
    if (error.name === "ValidationError") {
      const messages = Object.values(error.errors).map((item) => item.message);
      return sendError(res, messages.join("; "), 400);
    }
    return sendError(res, error.message, 500);
  }
}

/**
 * Delete a question.
 */
export async function deleteQuestion(req, res) {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);
    if (!question) {
      return sendError(res, "Question not found", 404);
    }
    return sendSuccess(res, question);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
}

/**
 * Toggle active status of a question.
 */
export async function toggleQuestionStatus(req, res) {
  try {
    const question = await Question.findById(req.params.id);
    if (!question) {
      return sendError(res, "Question not found", 404);
    }
    question.active = !question.active;
    await question.save();
    return sendSuccess(res, question);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
}

/**
 * Bulk import questions from JSON array.
 */
export async function bulkImportQuestions(req, res) {
  try {
    const questions = Array.isArray(req.body) ? req.body : req.body.questions;
    if (!Array.isArray(questions) || questions.length === 0) {
      return sendError(res, "Bulk import requires a non-empty questions array", 400);
    }

    const validationErrors = [];
    questions.forEach((questionData, index) => {
      const question = new Question(questionData);
      const validationError = question.validateSync();
      if (validationError) {
        const messages = Object.values(validationError.errors).map((item) => item.message);
        validationErrors.push({
          index,
          errors: messages,
        });
      }
    });

    if (validationErrors.length > 0) {
      return sendError(res, "Bulk import validation failed", 400);
    }

    const insertedQuestions = await Question.insertMany(questions, {
      ordered: true,
    });
    return sendSuccess(res, insertedQuestions, 201);
  } catch (error) {
    return sendError(res, error.message, 500);
  }
}
