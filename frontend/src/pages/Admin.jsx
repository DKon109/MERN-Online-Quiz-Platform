import { useEffect, useMemo, useState } from "react";
import {
  bulkImportQuestions,
  createQuestion,
  deleteQuestion,
  getQuestions,
  toggleQuestion,
  updateQuestion,
} from "../api/adminApi.js";
import BulkImportPanel from "../components/BulkImportPanel.jsx";
import QuestionForm from "../components/QuestionForm.jsx";
import QuestionTable from "../components/QuestionTable.jsx";

function getErrorMessage(error) {
  if (!error) return "Unknown error";
  if (typeof error === "string") return error;
  return error.message || "Something went wrong";
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

export default function Admin() {
  const [questions, setQuestions] = useState([]);
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [isImporting, setIsImporting] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [pageSize, setPageSize] = useState(5);
  const [sortField, setSortField] = useState("createdAt");
  const [sortDirection, setSortDirection] = useState("desc");

  // Sort locally after loading all admin questions, including inactive ones.
  const sortedQuestions = useMemo(() => {
    return [...questions].sort((first, second) => {
      const firstValue = new Date(first[sortField] || 0).getTime();
      const secondValue = new Date(second[sortField] || 0).getTime();
      return sortDirection === "desc" ? secondValue - firstValue : firstValue - secondValue;
    });
  }, [questions, sortField, sortDirection]);

  const totalQuestions = sortedQuestions.length;
  const totalPages = pageSize === "all" ? 1 : Math.max(1, Math.ceil(totalQuestions / Number(pageSize)));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = pageSize === "all" ? 0 : (safeCurrentPage - 1) * Number(pageSize);
  const endIndex = pageSize === "all" ? totalQuestions : startIndex + Number(pageSize);
  // Slice after sorting so pagination order stays stable when page size changes.
  const paginatedQuestions = pageSize === "all" ? sortedQuestions : sortedQuestions.slice(startIndex, endIndex);

  useEffect(() => {
    loadQuestions();
  }, []);

  useEffect(() => {
    // Keep the current page valid after deletion, import, or page-size changes.
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  async function loadQuestions() {
    setIsLoading(true);
    setError("");
    setSuccess("");

    try {
      const response = await getQuestions();
      setQuestions(response || []);
    } catch (loadError) {
      setError(getErrorMessage(loadError));
    } finally {
      setIsLoading(false);
    }
  }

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
      // Reload from the API so the table reflects database validation/defaults.
      setEditingQuestion(null);
      await loadQuestions();
      scrollToTop();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      scrollToTop();
    } finally {
      setIsSaving(false);
    }
  }

  function handleEditQuestion(question) {
    setEditingQuestion(question);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleDeleteQuestion(id) {
    if (!window.confirm("Delete this question?")) return;

    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      await deleteQuestion(id);
      setSuccess("Question deleted.");
      await loadQuestions();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleToggleQuestion(question) {
    setIsSaving(true);
    setError("");
    setSuccess("");

    try {
      await toggleQuestion(question._id, question.active);
      setSuccess(`Question ${question.active ? "deactivated" : "activated"}.`);
      await loadQuestions();
    } catch (toggleError) {
      setError(getErrorMessage(toggleError));
    } finally {
      setIsSaving(false);
    }
  }

  async function handleBulkImport(questionsToImport) {
    setIsImporting(true);
    setError("");
    setSuccess("");

    try {
      // Bulk import is handled separately so the form save button stays independent.
      await bulkImportQuestions(questionsToImport);
      setSuccess("Bulk import successful.");
      await loadQuestions();
      scrollToTop();
    } catch (importError) {
      setError(getErrorMessage(importError));
      scrollToTop();
    } finally {
      setIsImporting(false);
    }
  }

  return (
    <main className="admin-shell">
      <header className="admin-header">
        <p className="eyebrow">Admin Dashboard</p>
        <h1>Question Management</h1>
        <p>Create, edit, toggle active status, delete questions, and import JSON data for the quiz.</p>
      </header>

      {error && <div className="message error">{error}</div>}
      {success && <div className="message success">{success}</div>}

      <div className="admin-layout">
        <div className="admin-stack">
          <QuestionForm
            editingQuestion={editingQuestion}
            isSubmitting={isSaving}
            onCancelEdit={() => setEditingQuestion(null)}
            onSubmit={handleSaveQuestion}
          />

          <BulkImportPanel isSubmitting={isImporting} onImport={handleBulkImport} />
        </div>

        <QuestionTable
          currentPage={safeCurrentPage}
          endIndex={endIndex}
          isLoading={isLoading}
          onDelete={handleDeleteQuestion}
          onEdit={handleEditQuestion}
          onNextPage={() => setCurrentPage((page) => Math.min(page + 1, totalPages))}
          onPageJump={(page) => setCurrentPage(Number(page) || 1)}
          onPageSizeChange={(value) => setPageSize(value)}
          onPreviousPage={() => setCurrentPage((page) => Math.max(page - 1, 1))}
          onSortDirectionChange={(direction) => setSortDirection(direction)}
          onSortFieldChange={(field) => setSortField(field)}
          onToggle={handleToggleQuestion}
          pageSize={pageSize}
          questions={paginatedQuestions}
          sortDirection={sortDirection}
          sortField={sortField}
          startIndex={startIndex}
          totalPages={totalPages}
          totalQuestions={totalQuestions}
        />
      </div>
    </main>
  );
}
