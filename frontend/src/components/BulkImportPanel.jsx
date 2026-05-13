import React, { useState } from "react";

const sampleJson = JSON.stringify(
  [
    {
      text: "Which runtime does MERN use?",
      questionCategory: "Node.js",
      options: ["Node.js", "Python", "PHP", "Java"],
      correctIndex: 0,
      timeLimit: 30,
      active: true
    }
  ],
  null,
  2
);

// Textarea-based JSON import. The backend still performs final schema validation.
export default function BulkImportPanel({ isSubmitting, onImport }) {
  const [jsonText, setJsonText] = useState(sampleJson);
  const [localError, setLocalError] = useState("");

  async function handleImport() {
    setLocalError("");

    try {
      const parsed = JSON.parse(jsonText);
      // Accept either a raw array or { questions: [...] } for easier testing.
      const questions = Array.isArray(parsed) ? parsed : parsed.questions;

      if (!Array.isArray(questions) || questions.length === 0) {
        setLocalError("JSON must be a non-empty array or an object with a questions array.");
        return;
      }

      await onImport(questions);
    } catch (error) {
      setLocalError(error.message || "Invalid JSON");
    }
  }

  return (
    <section className="admin-card bulk-panel">
      <div className="section-heading">
        <div>
          <h2>Bulk Import</h2>
          <p>Paste a JSON array of questions and import them together.</p>
        </div>
      </div>

      <textarea
        className="json-textarea"
        rows="14"
        value={jsonText}
        onChange={(event) => setJsonText(event.target.value)}
      />

      {localError && <p className="message error">{localError}</p>}

      <button className="button primary" type="button" onClick={handleImport} disabled={isSubmitting}>
        {isSubmitting ? "Importing..." : "Import Questions"}
      </button>
    </section>
  );
}
