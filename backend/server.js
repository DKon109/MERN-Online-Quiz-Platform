import "dotenv/config";
import express from "express";
import cors from "cors";
import rateLimit from "express-rate-limit";
import { connectDB } from "./config/db.js";
import { sendSuccess, sendError } from "./utils/envelope.js";
import authRoutes from "./routes/auth.routes.js";
import quizRoutes from "./routes/quiz.routes.js";
import adminRoutes from "./routes/admin.routes.js";

const app = express();
const PORT = process.env.PORT || 5000;

app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "http://localhost:5173",
    credentials: true,
  })
);
app.use(express.json({ limit: "1mb" }));

// Rate limit on auth endpoints to slow down brute-force attempts.
// Returns the standard app envelope (`{ success:false, error }`) so the
// frontend can surface a clear message instead of the library default
// "Too many requests".
const loginLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 30,
  standardHeaders: true,
  legacyHeaders: false,
  handler: (req, res) =>
    sendError(
      res,
      "Too many login attempts from this IP. Please try again in about 15 minutes.",
      429,
    ),
});

app.get("/api/health", (req, res) => {
  return sendSuccess(res, { ok: true });
});

app.use("/api/auth", loginLimiter, authRoutes);
app.use("/api/quiz", quizRoutes);
app.use("/api/admin", adminRoutes);

app.use((req, res) => {
  return sendError(res, "Not found", 404);
});

app.use((err, req, res, next) => {
  console.error(err);
  return sendError(res, err.message || "Internal server error", 500);
});

async function start() {
  try {
    if (process.env.MONGO_URI) {
      await connectDB();
    } else {
      console.warn("MONGO_URI not set — start MongoDB locally or set .env (see backend/.env.example)");
    }
    app.listen(PORT, () => {
      console.log(`API listening on http://localhost:${PORT}`);
    });
  } catch (e) {
    console.error("Failed to start server:", e);
    process.exit(1);
  }
}

start();
