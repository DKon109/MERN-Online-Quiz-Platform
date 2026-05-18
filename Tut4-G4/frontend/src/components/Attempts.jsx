import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/api.js";

function AttemptDetail({ attempt }) {
  const [open, setOpen] = useState(false);

  const scoreLabel =
    attempt.baseScore !== undefined && attempt.timeBonus !== undefined
      ? `${attempt.baseScore} + ${attempt.timeBonus?.toFixed(2)} bonus = ${attempt.score?.toFixed(2)}`
      : `${attempt.score} / ${attempt.total}`;

  return (
    <li
      className="attempt-card"
      style={{
        marginBottom: "0.75rem",
        listStyle: "none",
        border: "1px solid var(--border)",
        borderRadius: "8px",
        padding: "0.85rem 1rem",
        background: "var(--surface)",
      }}
    >
      <button
        className="attempt-toggle"
        type="button"
        onClick={() => setOpen((o) => !o)}
        style={{
          background: "none",
          border: "none",
          cursor: "pointer",
          padding: 0,
          textAlign: "left",
          width: "100%",
          fontSize: "inherit",
          color: "var(--text)",
        }}
        aria-expanded={open}
      >
        <span style={{ marginRight: "0.4rem" }}>{open ? "▾" : "▸"}</span>
        <strong>{scoreLabel}</strong>
        <span style={{ color: "var(--text-muted)", marginLeft: "0.75rem", fontSize: "0.9rem" }}>
          {new Date(attempt.attemptedAt).toLocaleString()}
        </span>
        <span style={{ color: "var(--text-muted)", marginLeft: "0.75rem", fontSize: "0.9rem" }}>
          ({attempt.total} questions)
        </span>
      </button>

      {open && attempt.answers?.length > 0 && (
        <ol style={{ marginTop: "0.5rem", paddingLeft: "1.25rem" }}>
          {attempt.answers.map((ans, i) => (
            <li key={ans.questionId ?? i} style={{ marginBottom: "0.6rem" }}>
              <p style={{ margin: "0 0 0.2rem", fontWeight: 500 }}>
                Q{i + 1}. {ans.questionText}
              </p>
              <p style={{ margin: "0 0 0.15rem", fontSize: "0.9rem" }}>
                Your answer:{" "}
                <span
                  style={{
                    color: ans.isCorrect ? "var(--correct)" : "var(--error)",
                    fontWeight: 600,
                  }}
                >
                  {ans.selectedOptionText}
                </span>{" "}
                {ans.isCorrect ? "✓" : "✗"}
              </p>
              <p style={{ margin: 0, fontSize: "0.85rem", color: "var(--text-muted)" }}>
                Time remaining when confirmed: {ans.secondsRemaining}s
              </p>
            </li>
          ))}
        </ol>
      )}

      {open && (!attempt.answers || attempt.answers.length === 0) && (
        <p style={{ marginTop: "0.4rem", color: "var(--text-muted)", fontSize: "0.9rem" }}>
          No answer detail available.
        </p>
      )}
    </li>
  );
}

export default function Attempts() {
  const [attempts, setAttempts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState("recent");

  const loadAttempts = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("/quiz/attempts/me");
      setAttempts(response.data?.attempts ?? []);
    } catch (e) {
      setError(e.message || "Failed to load attempts");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadAttempts();
  }, [loadAttempts]);

  useEffect(() => {
    const handleQuizSubmitted = () => {
      loadAttempts();
    };
    window.addEventListener("quiz:submitted", handleQuizSubmitted);
    return () => {
      window.removeEventListener("quiz:submitted", handleQuizSubmitted);
    };
  }, [loadAttempts]);

  const sortedAttempts = useMemo(() => {
    const sorted = [...attempts];
    if (sortBy === "score") {
      sorted.sort((a, b) => b.score - a.score || new Date(b.attemptedAt) - new Date(a.attemptedAt));
      return sorted;
    }
    sorted.sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt));
    return sorted;
  }, [attempts, sortBy]);

  return (
    <section className="user-page user-card list-page">
      <h2>My Attempts</h2>
      <div className="user-toolbar" style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
        <button type="button" onClick={loadAttempts} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
        <label>
          Sort:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ marginLeft: "0.35rem" }}>
            <option value="recent">Most recent</option>
            <option value="score">Highest score</option>
          </select>
        </label>
      </div>

      {error && <p style={{ color: "var(--error)" }}>{error}</p>}

      {!loading && !error && sortedAttempts.length === 0 && (
        <p style={{ color: "var(--text-muted)" }}>No attempts yet. Play a quiz to see your history here.</p>
      )}

      {sortedAttempts.length > 0 && (
        <ul className="attempt-list" style={{ padding: 0 }}>
          {sortedAttempts.map((attempt) => (
            <AttemptDetail key={attempt.attemptId} attempt={attempt} />
          ))}
        </ul>
      )}
    </section>
  );
}
