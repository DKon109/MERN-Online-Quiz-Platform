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
    <section style={{ maxWidth: 400 }}>
      <h2>Login</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ marginBottom: "0.75rem" }}>
          <label htmlFor="login-email">Email</label>
          <input id="login-email" type="email" {...register("email")} />
          {errors.email && (
            <p style={{ color: "red", margin: 0 }}>{errors.email.message}</p>
          )}
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label htmlFor="login-password">Password</label>
          <input
            id="login-password"
            type="password"
            {...register("password")}
          />
          {errors.password && (
            <p style={{ color: "red", margin: 0 }}>{errors.password.message}</p>
          )}
        </div>

        {status === "error" && error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <button type="submit" disabled={isSubmitting || status === "loading"}>
          {isSubmitting ? "Logging in..." : "Login"}
        </button>
      </form>

      <p>
        No account? <Link to="/register">Register</Link>
      </p>
    </section>
  );
}
