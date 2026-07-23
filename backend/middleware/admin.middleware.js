import { sendError } from "../utils/envelope.js";

export function requireAdmin(req, res, next) {
  // requireAuth attaches req.user; this guard blocks normal players from admin APIs.
  if (!req.user || req.user.role !== "admin") {
    return sendError(res, "Admin access required", 403);
  }
  next();
}
