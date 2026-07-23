import { useState } from "react";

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
    totalQuestions,
}) {
    const [jumpPage, setJumpPage] = useState("");

    function handleJumpSubmit(event) {
        event.preventDefault();
        // Parent owns pagination state, so the table only forwards the requested page.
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
                <label className="toolbar-field">
                    <span>Sort by</span>
                    <select value={sortField} onChange={(event) => onSortFieldChange(event.target.value)}>
                        <option value="createdAt">Created time</option>
                        <option value="updatedAt">Updated time</option>
                    </select>
                </label>

                <label className="toolbar-field">
                    <span>Order</span>
                    <select value={sortDirection} onChange={(event) => onSortDirectionChange(event.target.value)}>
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
                        <table className="questions-table">
                            <thead>
                                <tr>
                                    <th>Question</th>
                                    <th>Answer</th>
                                    <th>Time</th>
                                    <th>Status</th>
                                    <th>Actions</th>
                                </tr>
                            </thead>
                            <tbody>
                                {questions.map((question) => (
                                    <tr key={question._id}>
                                        {/* data-label values become mobile card labels in the responsive CSS. */}
                                        <td data-label="Question">
                                            <strong>{question.text}</strong>
                                            <span className="option-preview">{question.options?.join(" / ")}</span>
                                        </td>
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
                                                <button className="button secondary" type="button" onClick={() => onToggle(question)}>
                                                    {question.active ? "Deactivate" : "Activate"}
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
                        <div className="pagination-controls">
                            <button className="button secondary" type="button" onClick={onPreviousPage} disabled={currentPage <= 1}>
                                Previous
                            </button>
                            <span>
                                Page {currentPage} of {totalPages}
                            </span>
                            <button className="button secondary" type="button" onClick={onNextPage} disabled={currentPage >= totalPages}>
                                Next
                            </button>
                        </div>

                        <form className="jump-form" onSubmit={handleJumpSubmit}>
                            <label>
                                <span>Jump to</span>
                                <input value={jumpPage} onChange={(event) => setJumpPage(event.target.value)} type="number" min="1" max={totalPages} />
                            </label>
                            <button className="button secondary" type="submit">
                                Go
                            </button>
                        </form>
                    </div>
                </>
            )}
        </section>
    );
}
