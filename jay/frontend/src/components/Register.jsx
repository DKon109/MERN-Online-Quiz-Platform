import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useNavigate, Link } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const registerSchema = z
  .object({
    username: z
      .string()
      .trim()
      .min(3, "At least 3 characters")
      .max(30, "At most 30 characters"),
    email: z.string().trim().email("Valid email required"),
    password: z.string().min(8, "At least 8 characters"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

export default function Register() {
  const navigate = useNavigate();
  const { register: doRegister, status, error } = useAuth();

  const {
    register,
    handleSubmit,
    formState: { errors, isSubmitting },
  } = useForm({ resolver: zodResolver(registerSchema) });

  const onSubmit = async ({ confirmPassword, ...payload }) => {
    try {
      await doRegister(payload);
      navigate("/");
    } catch {
      // error is shown via context state
    }
  };

  return (
    <section style={{ maxWidth: 400 }}>
      <h2>Register</h2>
      <form onSubmit={handleSubmit(onSubmit)} noValidate>
        <div style={{ marginBottom: "0.75rem" }}>
          <label htmlFor="reg-username">Username</label>
          <input id="reg-username" {...register("username")} />
          {errors.username && (
            <p style={{ color: "red", margin: 0 }}>{errors.username.message}</p>
          )}
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label htmlFor="reg-email">Email</label>
          <input id="reg-email" type="email" {...register("email")} />
          {errors.email && (
            <p style={{ color: "red", margin: 0 }}>{errors.email.message}</p>
          )}
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label htmlFor="reg-password">Password</label>
          <input
            id="reg-password"
            type="password"
            {...register("password")}
          />
          {errors.password && (
            <p style={{ color: "red", margin: 0 }}>{errors.password.message}</p>
          )}
        </div>

        <div style={{ marginBottom: "0.75rem" }}>
          <label htmlFor="reg-confirm">Confirm Password</label>
          <input
            id="reg-confirm"
            type="password"
            {...register("confirmPassword")}
          />
          {errors.confirmPassword && (
            <p style={{ color: "red", margin: 0 }}>
              {errors.confirmPassword.message}
            </p>
          )}
        </div>

        {status === "error" && error && (
          <p style={{ color: "red" }}>{error}</p>
        )}

        <button type="submit" disabled={isSubmitting || status === "loading"}>
          {isSubmitting ? "Registering..." : "Register"}
        </button>
      </form>

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </section>
  );
}
