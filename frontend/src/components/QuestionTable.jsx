import React, { useState } from "react";

// Table component stays presentational; sorting, pagination, and API actions live in Admin.jsx.
// This keeps the page-level state in one place while this component focuses on rendering controls.
export default function QuestionTable({
  currentPage,
  endIndex,
  isLoading,
  onDelete,
  onEdit,
  onNextPage,
  onPageJump,
  onPageSizeChange,
  onPreviousPage,
  onSortDirectionChange,
  onSortFieldChange,
  onToggle,
  pageSize,
  questions,
  sortDirection,
  sortField,
  startIndex,
  totalPages,
  totalQuestions
}) {
  const [jumpPage, setJumpPage] = useState("");

  function handleJumpSubmit(event) {
    event.preventDefault();
    // Parent validates the page range against totalPages.
    onPageJump(jumpPage);
    setJumpPage("");
  }

  if (isLoading) {
    return (
      <section className="admin-card">
        <p className="muted-text">Loading questions...</p>
      </section>
    );
  }

  return (
    <section className="admin-card question-table-card">
      <div className="section-heading">
        <div>
          <h2>Questions</h2>
          <p>{totalQuestions} question{totalQuestions === 1 ? "" : "s"} available.</p>
        </div>
      </div>

      <div className="table-toolbar">
        {/* These controls update parent state, then Admin.jsx recalculates sorted and paginated rows. */}
        <label className="toolbar-field">
          <span>Sort by</span>
          <select value={sortField} onChange={(event) => onSortFieldChange(event.target.value)}>
            <option value="createdAt">Created time</option>
            <option value="updatedAt">Updated time</option>
          </select>
        </label>

        <label className="toolbar-field">
          <span>Order</span>
          <select
            value={sortDirection}
            onChange={(event) => onSortDirectionChange(event.target.value)}
          >
            <option value="desc">Newest first</option>
            <option value="asc">Oldest first</option>
          </select>
        </label>

        <label className="toolbar-field">
          <span>Page size</span>
          <select value={pageSize} onChange={(event) => onPageSizeChange(event.target.value)}>
            <option value={5}>5 per page</option>
            <option value={10}>10 per page</option>
            <option value={15}>15 per page</option>
            <option value={20}>20 per page</option>
            <option value="all">Show all</option>
          </select>
        </label>
      </div>

      {totalQuestions === 0 ? (
        <p className="muted-text">No questions yet.</p>
      ) : (
        <>
          <div className="table-wrap">
            {/* The same semantic table is reused on desktop and mobile.
                CSS keeps it as a normal table on wide screens and turns each row into a card on narrow screens. */}
            <table className="questions-table">
              <thead>
                <tr>
                  <th>Question</th>
                  <th>Category</th>
                  <th>Answer</th>
                  <th>Time</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {questions.map((question) => (
                  <tr key={question._id}>
                    {/* data-label values become visible field labels when CSS converts rows into mobile cards.
                        They are hidden in the desktop table because the table header already provides labels. */}
                    <td data-label="Question">
                      <strong>{question.text}</strong>
                      <span className="option-preview">
                        {question.options?.join(" / ")}
                      </span>
                    </td>
                    <td data-label="Category">{question.questionCategory || "General"}</td>
                    <td data-label="Answer">Option {(question.correctIndex ?? 0) + 1}</td>
                    <td data-label="Time">{question.timeLimit ?? 30}s</td>
                    <td data-label="Status">
                      <span className={question.active ? "status active" : "status inactive"}>
                        {question.active ? "Active" : "Inactive"}
                      </span>
                    </td>
                    <td data-label="Actions">
                      <div className="table-actions">
                        <button className="button secondary" type="button" onClick={() => onEdit(question)}>
                          Edit
                        </button>
                        <button className="button secondary" type="button" onClick={() => onToggle(question._id)}>
                          Toggle
                        </button>
                        <button className="button danger" type="button" onClick={() => onDelete(question._id)}>
                          Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="pagination-bar">
            {/* Pagination is split into summary, previous/next controls, and direct jump input.
                CSS centers these groups in mobile card mode so the bottom controls remain readable. */}
            <p className="muted-text">
              Showing {startIndex}-{endIndex} of {totalQuestions}
            </p>

            <div className="pagination-controls">
              <button
                className="button secondary"
                type="button"
                onClick={onPreviousPage}
                disabled={currentPage <= 1}
              >
                Previous
              </button>
              <span>Page {currentPage} of {totalPages}</span>
              <button
                className="button secondary"
                type="button"
                onClick={onNextPage}
                disabled={currentPage >= totalPages}
              >
                Next
              </button>
            </div>

            <form className="jump-form" onSubmit={handleJumpSubmit}>
              <label>
                <span>Jump to page</span>
                <input
                  type="number"
                  min="1"
                  max={totalPages}
                  value={jumpPage}
                  onChange={(event) => setJumpPage(event.target.value)}
                  disabled={totalPages <= 1}
                />
              </label>
              <button className="button secondary" type="submit" disabled={totalPages <= 1}>
                Go
              </button>
            </form>
          </div>
        </>
      )}
    </section>
  );
}
