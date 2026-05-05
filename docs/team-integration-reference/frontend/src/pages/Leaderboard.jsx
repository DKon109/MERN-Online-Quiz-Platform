import { useEffect, useState } from 'react';
import { apiClient } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';

const Leaderboard = () => {
  const [rows, setRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadLeaderboard = async () => {
      try {
        const leaderboard = await apiClient.get(API_ENDPOINTS.LEADERBOARD);
        setRows(leaderboard);
      } catch (apiError) {
        setError(apiError.message || 'Failed to load leaderboard');
      } finally {
        setLoading(false);
      }
    };

    loadLeaderboard();
  }, []);

  if (loading) {
    return <p className="page-message">Loading leaderboard...</p>;
  }

  if (error) {
    return <p className="page-message error-text">{error}</p>;
  }

  return (
    <main className="container page">
      <h2>Leaderboard</h2>

      {!rows.length && <p className="card">No leaderboard data yet.</p>}

      {!!rows.length && (
        <div className="card table-wrap">
          <table>
            <thead>
              <tr>
                <th>Rank</th>
                <th>Username</th>
                <th>Score</th>
                <th>Total Questions</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => (
                <tr key={`${row.username}-${row.date}-${row.rank}`}>
                  <td>{row.rank}</td>
                  <td>{row.username}</td>
                  <td>{row.score}</td>
                  <td>{row.totalQuestions}</td>
                  <td>{new Date(row.date).toLocaleString()}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </main>
  );
};

export default Leaderboard;
