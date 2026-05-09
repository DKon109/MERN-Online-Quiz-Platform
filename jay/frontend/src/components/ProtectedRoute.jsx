import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function ProtectedRoute({ children }) {
  const { token, status } = useAuth();
  const location = useLocation();

  // Avoid flicker while /auth/me is being verified on initial load
  if (token && status === "idle") {
    return <p>Loading...</p>;
  }

  // Redirect unauthenticated users to login
  if (!token) {
    return <Navigate to="/login" state={{ from: location }} replace />;
  }

  // Authenticated — render the protected page
  return children;
}