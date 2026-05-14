import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const QUESTIONS_URL = `${API_BASE_URL}/admin/questions`;

// Keep response unwrapping in one place so components receive the API envelope.
function unwrap(response) {
  return response.data;
}

// Admin dashboard data loading.
export async function getQuestions() {
  const response = await axios.get(QUESTIONS_URL);
  return unwrap(response);
}

// Create and update both send the same question field contract.
export async function createQuestion(payload) {
  const response = await axios.post(QUESTIONS_URL, payload);
  return unwrap(response);
}

export async function updateQuestion(id, payload) {
  const response = await axios.put(`${QUESTIONS_URL}/${id}`, payload);
  return unwrap(response);
}

export async function deleteQuestion(id) {
  const response = await axios.delete(`${QUESTIONS_URL}/${id}`);
  return unwrap(response);
}

// Toggle only changes the active/inactive status.
export async function toggleQuestion(id) {
  const response = await axios.patch(`${QUESTIONS_URL}/${id}/toggle`);
  return unwrap(response);
}

// The backend expects { questions: [...] } for textarea bulk import.
export async function bulkImportQuestions(questions) {
  const response = await axios.post(`${QUESTIONS_URL}/bulk-import`, {
    questions
  });
  return unwrap(response);
}
