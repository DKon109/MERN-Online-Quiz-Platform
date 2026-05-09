import { Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Home() {
  const { token, user } = useAuth();

  return (
    <main>
      <h1>Quiz Game</h1>

      {token ? (
        // Logged-in user: show entry points to game features
        <>
          <p>Welcome back, {user?.username}!</p>
          <ul>
            <li>
              <Link to="/play">Start a new quiz</Link>
            </li>
            <li>
              <Link to="/history">View my past attempts</Link>
            </li>
            <li>
              <Link to="/leaderboard">View leaderboard</Link>
            </li>
          </ul>
        </>
      ) : (
        // Visitor: explain the app and prompt sign-in
        <>
          <p>A timed multiple-choice quiz game.</p>
          <p>
            <Link to="/login">Login</Link> or{" "}
            <Link to="/register">Register</Link> to play.
          </p>
        </>
      )}
    </main>
  );
}