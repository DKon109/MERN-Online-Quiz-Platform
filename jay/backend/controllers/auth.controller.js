import { sendSuccess, sendError } from "../utils/envelope.js";

/**
 * Stubs — Member A implements register, login, logout (client clears JWT).
 */
export async function register(req, res) {
  return sendSuccess(res, { message: "TODO: implement register" }, 501);
}

export async function login(req, res) {
  return sendSuccess(res, { message: "TODO: implement login" }, 501);
}

export async function me(req, res) {
  if (!req.user) {
    return sendError(res, "Unauthenticated", 401);
  }
  return sendSuccess(res, { user: req.user });
}
