import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { useTheme } from "../context/ThemeContext.jsx";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const { theme, toggleTheme } = useTheme();
  const navigate = useNavigate();

  // Clear auth state and redirect to login
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav className="navbar">
      <Link className="navbar-brand" to="/">Home</Link>

      {/* Player-only links (logged in) */}
      {token && <Link className="navbar-link" to="/play">Play</Link>}
      {token && <Link className="navbar-link" to="/leaderboard">Leaderboard</Link>}
      {token && <Link className="navbar-link" to="/history">History</Link>}

      {/* Admin-only link */}
      {user?.role === "admin" && <Link className="navbar-link" to="/admin">Admin</Link>}

      {/* Right side: user info / auth buttons */}
      <span className="navbar-actions">
        <button
          className="navbar-button navbar-theme-button"
          onClick={toggleTheme}
          aria-label={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
          title={`Switch to ${theme === "light" ? "dark" : "light"} mode`}
        >
          {theme === "light" ? "🌙" : "☀️"}
        </button>

        {token ? (
          <>
            <span className="navbar-user">Hi, {user?.username}</span>
            <button className="navbar-button" onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link className="navbar-link" to="/login">Login</Link>
            <Link className="navbar-link navbar-register-link" to="/register">Register</Link>
          </>
        )}
      </span>
    </nav>
  );
}
