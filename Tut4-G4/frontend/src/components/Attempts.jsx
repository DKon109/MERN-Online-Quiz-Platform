import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/api.js";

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
    <section>
      <h2>My Attempts</h2>
      <button type="button" onClick={loadAttempts} disabled={loading}>
        {loading ? "Loading..." : "Load My Attempts"}
      </button>
      <label style={{ marginLeft: "0.75rem" }}>
        Sort:
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ marginLeft: "0.35rem" }}>
          <option value="recent">Most recent</option>
          <option value="score">Highest score</option>
        </select>
      </label>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {!!sortedAttempts.length && (
        <ol>
          {sortedAttempts.map((attempt) => (
            <li key={attempt.attemptId}>
              {attempt.score}/{attempt.total} - {new Date(attempt.attemptedAt).toLocaleString()}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
