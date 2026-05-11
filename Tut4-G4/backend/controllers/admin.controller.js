import { sendSuccess } from "../utils/envelope.js";

/**
 * Stubs — Member C implements CRUD, toggle active, bulk JSON import.
 */
export async function listQuestions(req, res) {
  return sendSuccess(res, { message: "TODO: list questions (admin)" });
}

export async function createQuestion(req, res) {
  return sendSuccess(res, { message: "TODO: create question" }, 501);
}

export async function updateQuestion(req, res) {
  return sendSuccess(res, { message: "TODO: update question" }, 501);
}

export async function deleteQuestion(req, res) {
  return sendSuccess(res, { message: "TODO: delete question" }, 501);
}

export async function bulkImportQuestions(req, res) {
  return sendSuccess(res, { message: "TODO: bulk import from JSON textarea" }, 501);
}
