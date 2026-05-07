import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

export default function GuestOnlyRoute({ children }) {
  const { token, status } = useAuth();

  // Avoid flicker while /auth/me is being verified
  if (token && status === "idle") {
    return <p>Loading...</p>;
  }

  // Already logged in — bounce away from login/register
  if (token) {
    return <Navigate to="/" replace />;
  }

  // Not logged in — show the public form
  return children;
}