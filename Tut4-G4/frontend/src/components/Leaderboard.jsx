import { useCallback, useEffect, useMemo, useState } from "react";
import { apiFetch } from "../api/api.js";

export default function Leaderboard() {
  const [entries, setEntries] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [sortBy, setSortBy] = useState("score");

  const loadLeaderboard = useCallback(async () => {
    setLoading(true);
    setError("");
    try {
      const response = await apiFetch("/quiz/leaderboard");
      setEntries(response.data?.leaderboard ?? []);
    } catch (e) {
      setError(e.message || "Failed to load leaderboard");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    const handleQuizSubmitted = () => {
      loadLeaderboard();
    };
    window.addEventListener("quiz:submitted", handleQuizSubmitted);
    return () => {
      window.removeEventListener("quiz:submitted", handleQuizSubmitted);
    };
  }, [loadLeaderboard]);

  const sortedEntries = useMemo(() => {
    const sorted = [...entries];
    if (sortBy === "recent") {
      sorted.sort((a, b) => new Date(b.attemptedAt) - new Date(a.attemptedAt));
      return sorted;
    }
    sorted.sort((a, b) => b.score - a.score || new Date(a.attemptedAt) - new Date(b.attemptedAt));
    return sorted;
  }, [entries, sortBy]);

  return (
    <section>
      <h2>Leaderboard</h2>
      <button type="button" onClick={loadLeaderboard} disabled={loading}>
        {loading ? "Loading..." : "Load Leaderboard"}
      </button>
      <label style={{ marginLeft: "0.75rem" }}>
        Sort:
        <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ marginLeft: "0.35rem" }}>
          <option value="score">Highest score</option>
          <option value="recent">Most recent</option>
        </select>
      </label>
      {error && <p style={{ color: "crimson" }}>{error}</p>}
      {!!sortedEntries.length && (
        <ol>
          {sortedEntries.map((entry) => (
            <li key={entry.attemptId}>
              {entry.username}: {entry.score}/{entry.total} - {new Date(entry.attemptedAt).toLocaleString()}
            </li>
          ))}
        </ol>
      )}
    </section>
  );
}
