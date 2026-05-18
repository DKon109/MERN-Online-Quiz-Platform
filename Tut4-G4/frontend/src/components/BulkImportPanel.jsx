import { useState } from "react";

const sampleJson = JSON.stringify(
    [
        {
            text: "Which runtime does MERN use?",
            options: ["Node.js", "Python", "PHP", "Java"],
            correctIndex: 0,
            timeLimit: 30,
            active: true,
        },
    ],
    null,
    2,
);

export default function BulkImportPanel({ isSubmitting, onImport }) {
    const [jsonText, setJsonText] = useState(sampleJson);
    const [localError, setLocalError] = useState("");

    async function handleImport() {
        setLocalError("");

        try {
            const parsed = JSON.parse(jsonText);
            // Accept either a raw array or { questions: [...] } to match backend support.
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

    async function handleFileUpload(event) {
        setLocalError("");
        const file = event.target.files?.[0];
        if (!file) return;

        // Restrict uploads to JSON before reading the file into the textarea preview.
        const isJsonFile = file.type === "application/json" || file.name.toLowerCase().endsWith(".json");
        if (!isJsonFile) {
            setLocalError("Please upload a .json file.");
            event.target.value = "";
            return;
        }

        try {
            const text = await file.text();
            setJsonText(text);
        } catch {
            setLocalError("Failed to read JSON file.");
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
                <input type="file" accept="application/json,.json" onChange={handleFileUpload} disabled={isSubmitting} />
            </label>

            <textarea
                className="json-textarea"
                value={jsonText}
                onChange={(event) => setJsonText(event.target.value)}
                placeholder="Paste a JSON array of questions"
            />

            {localError && <p className="muted-text" style={{ color: "#b42318" }}>{localError}</p>}

            <button className="button primary" type="button" onClick={handleImport} disabled={isSubmitting}>
                {isSubmitting ? "Importing..." : "Import questions"}
            </button>
        </section>
    );
}
