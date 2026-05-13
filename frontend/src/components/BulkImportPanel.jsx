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
// File upload is intentionally kept as a thin helper: it only reads a local .json file
// and copies the file text into the same textarea, so both paste-based and file-based
// imports share the exact same JSON parsing, client checks, and backend API call.
export default function BulkImportPanel({ isSubmitting, onImport }) {
  const [jsonText, setJsonText] = useState(sampleJson);
  const [localError, setLocalError] = useState("");

  async function handleFileUpload(event) {
    setLocalError("");

    const file = event.target.files?.[0];
    if (!file) return;

    // The accept attribute guides the browser file picker, while this check gives
    // a clear in-page message if a user still selects the wrong file type.
    const isJsonFile =
      file.type === "application/json" || file.name.toLowerCase().endsWith(".json");

    if (!isJsonFile) {
      setLocalError("Please upload a .json file.");
      event.target.value = "";
      return;
    }

    try {
      // File.text() is a browser-native async reader. Once it resolves, the result
      // becomes editable JSON text, and the existing Import button submits it.
      const uploadedText = await file.text();
      setJsonText(uploadedText);
    } catch (error) {
      setLocalError("Failed to read JSON file.");
    }
  }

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
          <p>Paste a JSON array of questions or upload a JSON file.</p>
        </div>
      </div>

      <label className="file-upload-field">
        <span>Upload JSON file</span>
        <input
          type="file"
          accept="application/json,.json"
          onChange={handleFileUpload}
          disabled={isSubmitting}
        />
      </label>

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
