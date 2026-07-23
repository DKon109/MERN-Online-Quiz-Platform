import { apiFetch } from "./api.js";

const ADMIN_BASE = "/admin/questions";

function unwrap(response) {
  // Backend responses use { success, data }, so components only receive the payload.
  return response.data;
}

export async function getQuestions() {
  const response = await apiFetch(ADMIN_BASE);
  return unwrap(response);
}

export async function createQuestion(payload) {
  const response = await apiFetch(ADMIN_BASE, {
    method: "POST",
    body: JSON.stringify(payload),
  });
  return unwrap(response);
}

export async function updateQuestion(id, payload) {
  const response = await apiFetch(`${ADMIN_BASE}/${id}`, {
    method: "PATCH",
    body: JSON.stringify(payload),
  });
  return unwrap(response);
}

export async function deleteQuestion(id) {
  const response = await apiFetch(`${ADMIN_BASE}/${id}`, {
    method: "DELETE",
  });
  return unwrap(response);
}

export async function toggleQuestion(id, currentActive) {
  // Toggle is implemented as a normal PATCH so active status shares update validation.
  return updateQuestion(id, { active: !currentActive });
}

export async function bulkImportQuestions(questions) {
  const response = await apiFetch(`${ADMIN_BASE}/bulk`, {
    method: "POST",
    body: JSON.stringify({ questions }),
  });
  return unwrap(response);
}
