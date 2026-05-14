import { sendError } from "../utils/apiResponse.js";

export function notFoundHandler(req, res) {
  sendError(res, `Route not found: ${req.originalUrl}`, 404);
}

export function errorHandler(error, req, res, next) {
  const statusCode = error.statusCode || 500;
  const message = error.message || "Internal server error";

  sendError(res, message, statusCode);
}
