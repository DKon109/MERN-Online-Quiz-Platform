import { useEffect, useState } from 'react';
import { apiClient } from '../api/apiClient';
import { API_ENDPOINTS } from '../api/endpoints';

const Attempts = () => {
  const [attempts, setAttempts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadAttempts = async () => {
      try {
        const history = await apiClient.get(API_ENDPOINTS.HISTORY);
        setAttempts(history);
      } catch (apiError) {
        setError(apiError.message || 'Failed to load attempts');
      } finally {
        setLoading(false);
      }
    };

    loadAttempts();
  }, []);

  if (loading) {
    return <p className="page-message">Loading attempts...</p>;
  }

  if (error) {
    return <p className="page-message error-text">{error}</p>;
  }

  return (
    <main className="container page">
      <h2>My Attempts</h2>

      {!attempts.length && <p className="card">No attempts yet.</p>}

      <div className="review-list">
        {attempts.map((attempt) => (
          <details className="card" key={attempt.id}>
            <summary>
              {new Date(attempt.createdAt).toLocaleString()} - Score {attempt.score}/{attempt.totalQuestions}
            </summary>

            <div className="details-list">
              {attempt.answers.map((answer, index) => (
                <div className="sub-card" key={`${attempt.id}-${answer.questionId}-${index}`}>
                  <p>
                    <strong>Q:</strong> {answer.questionText}
                  </p>
                  <p>
                    <strong>Your answer:</strong> {answer.selectedAnswer}
                  </p>
                  <p>
                    <strong>Correct answer:</strong> {answer.correctAnswer}
                  </p>
                  <p className={answer.isCorrect ? 'success-text' : 'error-text'}>
                    {answer.isCorrect ? 'Correct' : 'Incorrect'}
                  </p>
                  {answer.explanation && (
                    <p>
                      <strong>Explanation:</strong> {answer.explanation}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </details>
        ))}
      </div>
    </main>
  );
};

export default Attempts;
