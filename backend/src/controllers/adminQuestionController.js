import Question from "../models/Question.js";
import { sendError, sendSuccess } from "../utils/apiResponse.js";

// Convert Mongoose validation details into the assignment response envelope.
function sendValidationError(res, error) {
  const messages = Object.values(error.errors).map((item) => item.message);
  sendError(res, messages.join("; "), 400);
}

// Bulk import needs per-item errors, so it returns an array instead of one string.
function getValidationMessages(error) {
  return Object.values(error.errors).map((item) => item.message);
}

export async function listQuestions(req, res, next) {
  try {
    // Admin view lists all questions, including inactive ones.
    const questions = await Question.find().sort({ createdAt: -1 });

    sendSuccess(res, questions);
  } catch (error) {
    next(error);
  }
}

export async function createQuestion(req, res, next) {
  try {
    // Mongoose schema validation enforces the backend question contract.
    const question = await Question.create(req.body);

    sendSuccess(res, question, 201);
  } catch (error) {
    if (error.name === "ValidationError") {
      sendValidationError(res, error);
      return;
    }

    next(error);
  }
}

export async function updateQuestion(req, res, next) {
  try {
    const question = await Question.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      // Ensure update requests follow the same schema rules as create requests.
      runValidators: true
    });

    if (!question) {
      sendError(res, "Question not found", 404);
      return;
    }

    sendSuccess(res, question);
  } catch (error) {
    if (error.name === "ValidationError") {
      sendValidationError(res, error);
      return;
    }

    next(error);
  }
}

export async function deleteQuestion(req, res, next) {
  try {
    const question = await Question.findByIdAndDelete(req.params.id);

    if (!question) {
      sendError(res, "Question not found", 404);
      return;
    }

    sendSuccess(res, question);
  } catch (error) {
    next(error);
  }
}

export async function toggleQuestionStatus(req, res, next) {
  try {
    const question = await Question.findById(req.params.id);

    if (!question) {
      sendError(res, "Question not found", 404);
      return;
    }

    // Toggle only the active flag; all other question fields remain unchanged.
    question.active = !question.active;
    await question.save();

    sendSuccess(res, question);
  } catch (error) {
    next(error);
  }
}

export async function bulkImportQuestions(req, res, next) {
  try {
    // Accept both a raw JSON array and { questions: [...] } from the textarea UI.
    const questions = Array.isArray(req.body) ? req.body : req.body.questions;

    if (!Array.isArray(questions) || questions.length === 0) {
      sendError(res, "Bulk import requires a non-empty questions array", 400);
      return;
    }

    const validationErrors = [];

    // Validate every item before inserting anything, so the import is all-or-nothing.
    questions.forEach((questionData, index) => {
      const question = new Question(questionData);
      const validationError = question.validateSync();

      if (validationError) {
        validationErrors.push({
          index,
          errors: getValidationMessages(validationError)
        });
      }
    });

    if (validationErrors.length > 0) {
      sendError(res, "Bulk import validation failed", 400, {
        errors: validationErrors
      });
      return;
    }

    const insertedQuestions = await Question.insertMany(questions, {
      ordered: true
    });

    sendSuccess(res, insertedQuestions, 201);
  } catch (error) {
    next(error);
  }
}
