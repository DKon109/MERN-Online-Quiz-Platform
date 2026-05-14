import React, { useEffect, useMemo, useState } from "react";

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
    // Bulk import returns item-level validation errors from the backend.
    return data.data.errors
      .map((item) => `Item ${item.index + 1}: ${item.errors.join(", ")}`)
      .join("; ");
  }

  return data?.error || error.message || "Something went wrong";
}

function scrollToTop() {
  window.scrollTo({ top: 0, behavior: "smooth" });
}

// Container page: owns API calls, UI state, sorting, and pagination.
export default function Admin() {
  const [editingQuestion, setEditingQuestion] = useState(null);
  const [error, setError] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [isBulkImporting, setIsBulkImporting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  const [pageSize, setPageSize] = useState(5);
  const [questions, setQuestions] = useState([]);
  const [sortDirection, setSortDirection] = useState("desc");
  const [sortField, setSortField] = useState("createdAt");
  const [success, setSuccess] = useState("");

  // Sort before pagination so every page follows the same selected order.
  const sortedQuestions = useMemo(() => {
    return [...questions].sort((first, second) => {
      const firstTime = new Date(first[sortField] || 0).getTime();
      const secondTime = new Date(second[sortField] || 0).getTime();

      return sortDirection === "desc"
        ? secondTime - firstTime
        : firstTime - secondTime;
    });
  }, [questions, sortDirection, sortField]);

  const totalQuestions = sortedQuestions.length;
  const totalPages =
    pageSize === "all" ? 1 : Math.max(1, Math.ceil(totalQuestions / pageSize));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const startIndex = pageSize === "all" ? 0 : (safeCurrentPage - 1) * pageSize;
  const endIndex = pageSize === "all" ? totalQuestions : startIndex + pageSize;
  const paginatedQuestions =
    pageSize === "all" ? sortedQuestions : sortedQuestions.slice(startIndex, endIndex);

  // Reload from MongoDB after every mutation so the UI stays consistent with backend state.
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

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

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
      // The success message is at the top, so return the user there after each operation.
      scrollToTop();
    } catch (saveError) {
      setError(getErrorMessage(saveError));
      scrollToTop();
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
      scrollToTop();
    } catch (deleteError) {
      setError(getErrorMessage(deleteError));
      scrollToTop();
    }
  }

  async function handleToggleQuestion(id) {
    setError("");
    setSuccess("");

    try {
      await toggleQuestion(id);
      setSuccess("Question status updated.");
      await loadQuestions();
      scrollToTop();
    } catch (toggleError) {
      setError(getErrorMessage(toggleError));
      scrollToTop();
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
      scrollToTop();
    } catch (importError) {
      setError(getErrorMessage(importError));
      scrollToTop();
    } finally {
      setIsBulkImporting(false);
    }
  }

  function handlePageSizeChange(nextPageSize) {
    setPageSize(nextPageSize === "all" ? "all" : Number(nextPageSize));
    setCurrentPage(1);
  }

  function handleSortFieldChange(nextSortField) {
    setSortField(nextSortField);
    setCurrentPage(1);
  }

  function handleSortDirectionChange(nextSortDirection) {
    setSortDirection(nextSortDirection);
    setCurrentPage(1);
  }

  function handlePreviousPage() {
    setCurrentPage((page) => Math.max(1, page - 1));
  }

  function handleNextPage() {
    setCurrentPage((page) => Math.min(totalPages, page + 1));
  }

  function handlePageJump(pageNumber) {
    const nextPage = Number(pageNumber);

    if (!Number.isInteger(nextPage)) return;
    if (nextPage < 1 || nextPage > totalPages) return;

    setCurrentPage(nextPage);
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
            currentPage={safeCurrentPage}
            isLoading={isLoading}
            onDelete={handleDeleteQuestion}
            onEdit={setEditingQuestion}
            onNextPage={handleNextPage}
            onPageJump={handlePageJump}
            onPageSizeChange={handlePageSizeChange}
            onPreviousPage={handlePreviousPage}
            onSortDirectionChange={handleSortDirectionChange}
            onSortFieldChange={handleSortFieldChange}
            onToggle={handleToggleQuestion}
            pageSize={pageSize}
            questions={paginatedQuestions}
            sortDirection={sortDirection}
            sortField={sortField}
            startIndex={totalQuestions === 0 ? 0 : startIndex + 1}
            endIndex={Math.min(endIndex, totalQuestions)}
            totalPages={totalPages}
            totalQuestions={totalQuestions}
          />
          <BulkImportPanel isSubmitting={isBulkImporting} onImport={handleBulkImport} />
        </div>
      </div>
    </main>
  );
}
