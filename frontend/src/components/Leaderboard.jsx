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
    loadLeaderboard();
  }, [loadLeaderboard]);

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
    <section className="user-page user-card list-page">
      <h2>Leaderboard</h2>
      <div className="user-toolbar" style={{ display: "flex", alignItems: "center", gap: "1rem", marginBottom: "0.75rem" }}>
        <button type="button" onClick={loadLeaderboard} disabled={loading}>
          {loading ? "Loading…" : "Refresh"}
        </button>
        <label>
          Sort:
          <select value={sortBy} onChange={(e) => setSortBy(e.target.value)} style={{ marginLeft: "0.35rem" }}>
            <option value="score">Highest score</option>
            <option value="recent">Most recent</option>
          </select>
        </label>
      </div>

      {error && <p style={{ color: "var(--error)" }}>{error}</p>}

      {!loading && !error && sortedEntries.length === 0 && (
        <p style={{ color: "var(--text-muted)" }}>No scores yet. Be the first to play!</p>
      )}

      {sortedEntries.length > 0 && (
        <ol className="leaderboard-list">
          {sortedEntries.map((entry, rank) => {
            const finalScore = entry.score?.toFixed(2) ?? entry.baseScore;
            const scoreDetail =
              entry.baseScore !== undefined && entry.timeBonus !== undefined
                ? `${entry.baseScore} + ${entry.timeBonus?.toFixed(2)} = ${finalScore}`
                : finalScore;
            return (
              <li className="leaderboard-item" key={entry.attemptId}>
                <strong>{rank + 1}. {entry.username}</strong>
                {" — "}
                {scoreDetail} / {entry.total}
                <span style={{ color: "var(--text-muted)", marginLeft: "0.75rem", fontSize: "0.9rem" }}>
                  {new Date(entry.attemptedAt).toLocaleString()}
                </span>
              </li>
            );
          })}
        </ol>
      )}
    </section>
  );
}
