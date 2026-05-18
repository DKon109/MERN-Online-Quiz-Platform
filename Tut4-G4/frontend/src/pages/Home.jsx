import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { token, user } = useAuth();

  return (
    <main className="user-page user-home">
      <section className="user-card home-card">
        <h1>Quiz Game</h1>

        {token ? (
          <>
            <p className="user-muted">Welcome back, {user?.username}!</p>
            <ul className="user-actions">
              <li>
                <Link className="user-action-link" to="/play">Start a new quiz</Link>
              </li>
              <li>
                <Link className="user-action-link" to="/history">View my past attempts</Link>
              </li>
              <li>
                <Link className="user-action-link" to="/leaderboard">View leaderboard</Link>
              </li>
            </ul>
          </>
        ) : (
          <>
            <p className="user-muted">A timed multiple-choice quiz game.</p>
            <p className="home-auth-links">
              <Link to="/login">Login</Link> or <Link to="/register">Register</Link> to play.
            </p>
          </>
        )}
      </section>
    </main>
  );
}
