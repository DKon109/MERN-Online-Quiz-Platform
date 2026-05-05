/**
 * Consistent API envelope: { success, data?, error? }
 */
export function sendSuccess(res, data, status = 200) {
  return res.status(status).json({ success: true, data });
}

export function sendError(res, error, status = 400) {
  const message = typeof error === "string" ? error : error?.message ?? "Request failed";
  return res.status(status).json({ success: false, error: message });
}
