import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function AdminRoute({ children }) {
  const { token, user, status } = useAuth();

  // Avoid flicker while /auth/me is being verified
  if (token && status === "idle") {
    return <p>Loading...</p>;
  }

  // Not logged in — send to login
  if (!token) {
    return <Navigate to="/login" replace />;
  }

  // Logged in but not an admin — send back to home
  if (user?.role !== "admin") {
    return <Navigate to="/" replace />;
  }

  // Admin — render the protected page
  return children;
}