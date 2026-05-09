import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function Navbar() {
  const { token, user, logout } = useAuth();
  const navigate = useNavigate();

  // Clear auth state and redirect to login
  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav
      style={{
        display: "flex",
        gap: "1rem",
        marginBottom: "1.5rem",
        alignItems: "center",
      }}
    >
      <Link to="/">Home</Link>

      {/* Player-only links (logged in) */}
      {token && <Link to="/play">Play</Link>}
      {token && <Link to="/leaderboard">Leaderboard</Link>}
      {token && <Link to="/history">History</Link>}

      {/* Admin-only link */}
      {user?.role === "admin" && <Link to="/admin">Admin</Link>}

      {/* Right side: user info / auth buttons */}
      <span style={{ marginLeft: "auto" }}>
        {token ? (
          <>
            <span style={{ marginRight: "1rem" }}>Hi, {user?.username}</span>
            <button onClick={handleLogout}>Logout</button>
          </>
        ) : (
          <>
            <Link to="/login" style={{ marginRight: "1rem" }}>Login</Link>
            <Link to="/register">Register</Link>
          </>
        )}
      </span>
    </nav>
  );
}