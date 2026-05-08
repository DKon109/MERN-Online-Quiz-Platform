import React from "react";

export default function QuestionTable({
  isLoading,
  onDelete,
  onEdit,
  onToggle,
  questions
}) {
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
          <p>{questions.length} question{questions.length === 1 ? "" : "s"} available.</p>
        </div>
      </div>

      {questions.length === 0 ? (
        <p className="muted-text">No questions yet.</p>
      ) : (
        <div className="table-wrap">
          <table>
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
                  <td>
                    <strong>{question.text}</strong>
                    <span className="option-preview">
                      {question.options?.join(" / ")}
                    </span>
                  </td>
                  <td>{question.questionCategory || "General"}</td>
                  <td>Option {(question.correctIndex ?? 0) + 1}</td>
                  <td>{question.timeLimit ?? 30}s</td>
                  <td>
                    <span className={question.active ? "status active" : "status inactive"}>
                      {question.active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td>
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
      )}
    </section>
  );
}
