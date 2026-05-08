import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const QUESTIONS_URL = `${API_BASE_URL}/admin/questions`;

function unwrap(response) {
  return response.data;
}

export async function getQuestions() {
  const response = await axios.get(QUESTIONS_URL);
  return unwrap(response);
}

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

export async function toggleQuestion(id) {
  const response = await axios.patch(`${QUESTIONS_URL}/${id}/toggle`);
  return unwrap(response);
}

export async function bulkImportQuestions(questions) {
  const response = await axios.post(`${QUESTIONS_URL}/bulk-import`, {
    questions
  });
  return unwrap(response);
}
