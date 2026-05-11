import { Link } from "react-router-dom";

export default function NotFound() {
  return (
    <main
      style={{
        textAlign: "center",
        padding: "4rem 1rem",
        color: "var(--text)",
      }}
    >
      <h1 style={{ fontSize: "4rem", margin: "0 0 0.5rem" }}>404</h1>
      <p style={{ color: "var(--text-muted)", marginBottom: "2rem" }}>
        The page you’re looking for doesn’t exist.
      </p>
      <Link to="/">← Back to Home</Link>
    </main>
  );
}
