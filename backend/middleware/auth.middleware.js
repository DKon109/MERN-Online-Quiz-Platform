import jwt from "jsonwebtoken";
import { sendError } from "../utils/envelope.js";

/**
 * Expects Authorization: Bearer <token>
 * Attaches req.user = { id, role, ...payload }
 */
export function requireAuth(req, res, next) {
  const header = req.headers.authorization;
  const token = header?.startsWith("Bearer ") ? header.slice(7) : null;

  if (!token) {
    return sendError(res, "Authentication required", 401);
  }

  try {
    const secret = process.env.JWT_SECRET;
    if (!secret) {
      return sendError(res, "Server misconfiguration", 500);
    }
    const payload = jwt.verify(token, secret);
    req.user = payload;
    next();
  } catch {
    return sendError(res, "Invalid or expired token", 401);
  }
}
