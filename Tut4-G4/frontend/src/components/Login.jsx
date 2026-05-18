import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, useLocation, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const loginSchema = z.object({
  email: z.string().trim().email("Valid email required"),
  password: z.string().min(1, "Password is required"),
});

export default function Login() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login, status, error } = useAuth();

  // Page the user wanted to reach before being bounced to /login
  const from = location.state?.from?.pathname;

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = async (values) => {
    try {
      const user = await login(values);
      // Honour the original destination, otherwise default by role
      const fallback = user.role === "admin" ? "/admin" : "/";
      navigate(from || fallback, { replace: true });
    } catch {
      // error is shown via context state
    }
  };

  return (
    <form className="form auth-card" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Login</h2>

      <div className="field">
        <label htmlFor="login-email">Email</label>
        <input id="login-email" type="email" {...register("email")} />
        {errors.email && (
          <p className="error-message">{errors.email.message}</p>
        )}
      </div>

      <div className="field">
        <label htmlFor="login-password">Password</label>
        <input id="login-password" type="password" {...register("password")} />
        {errors.password && (
          <p className="error-message">{errors.password.message}</p>
        )}
      </div>

      {status === "error" && error && <p className="error-message">{error}</p>}

      <button type="submit" disabled={isSubmitting || status === "loading"}>
        {isSubmitting ? "Logging in..." : "Login"}
      </button>

      <p className="form-footer">
        No account? <Link to="/register">Register</Link>
      </p>
    </form>
  );
}
