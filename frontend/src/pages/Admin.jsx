import React, { useEffect, useState } from "react";

import {
  bulkImportQuestions,
  createQuestion,
  deleteQuestion,
  getQuestions,
  toggleQuestion,
  updateQuestion
} from "../api/adminApi.js";
import BulkImportPanel from "../components/BulkImportPanel.jsx";
import QuestionForm from "../components/QuestionForm.jsx";
import QuestionTable from "../components/QuestionTable.jsx";

function getErrorMessage(error) {
  const data = error.response?.data;
  if (data?.data?.errors) {
    return data.data.errors
      .map((item) => `Item ${item.index + 1}: ${item.errors.join(", ")}`)
      .join("; ");
  }

  return data?.error || error.message || "Something went wrong";
}

export default function Admin() {
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [error, setError] = useState("");
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [questions, setQuestions] = useState([]);
  const [success, setSuccess] = useState("");

  async function loadQuestions() {
    setIsLoading(true);
    setError("");

    try {
      const response = await getQuestions();
      setQuestions(response.data || []);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }

  useEffect(() => {
    loadQuestions();
  }, []);

  async function handleSaveQuestion(payload) {
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      if (editingQuestion) {
        await updateQuestion(editingQuestion._id, payload);
        setSuccess("Question updated.");
      } else {
        await createQuestion(payload);
        setSuccess("Question created.");
      }

      setEditingQuestion(null);
      await loadQuestions();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleDeleteQuestion(id) {
    const shouldDelete = window.confirm("Delete this question?");
    if (!shouldDelete) return;

    setError("");
    setSuccess("");

    try {
      await deleteQuestion(id);
      setSuccess("Question deleted.");
      await loadQuestions();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    }
  }

  async function handleToggleQuestion(id) {
    setError("");
    setSuccess("");

    try {
      await toggleQuestion(id);
      setSuccess("Question status updated.");
      await loadQuestions();
    } catch (toggleError) {
      setError(getErrorMessage(toggleError));
    }
  }

  async function handleBulkImport(questionsToImport) {
    setIsBulkImporting(true);
    setError("");
    setSuccess("");

    try {
      const response = await bulkImportQuestions(questionsToImport);
      setSuccess(`${response.data?.length || 0} question(s) imported.`);
      await loadQuestions();
    } catch (importError) {
      setError(getErrorMessage(importError));
    } finally {
      setIsBulkImporting(false);
    }
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <div>
          <p className="eyebrow">Admin Dashboard</p>
          <h1>Question Management</h1>
          <p>
            Create, edit, deactivate, delete, and bulk import timed quiz questions.
          </p>
        </div>
      </header>

      {error && <p className="message error">{error}</p>}
      {success && <p className="message success">{success}</p>}

      <div className="admin-layout">
        <QuestionForm
          editingQuestion={editingQuestion}
          isSubmitting={isSaving}
          onCancelEdit={() => setEditingQuestion(null)}
          onSubmit={handleSaveQuestion}
        />

        <div className="admin-stack">
          <QuestionTable
            isLoading={isLoading}
            onDelete={handleDeleteQuestion}
            onEdit={setEditingQuestion}
            onToggle={handleToggleQuestion}
            questions={questions}
          />
          <BulkImportPanel isSubmitting={isBulkImporting} onImport={handleBulkImport} />
        </div>
      </div>
    </main>
  );
}
