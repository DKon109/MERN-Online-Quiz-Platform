import cors from "cors";
import dotenv from "dotenv";
import express from "express";
import mongoose from "mongoose";

import adminQuestionRoutes from "./routes/adminQuestionRoutes.js";
import healthRoutes from "./routes/healthRoutes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";

dotenv.config();

const app = express();
const port = process.env.PORT || 5000;
const mongoUri = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/quiz_game";
const clientOrigin = process.env.CLIENT_ORIGIN || "http://localhost:5173";

app.use(
  cors({
    origin: clientOrigin,
    credentials: true
  })
);
app.use(express.json());

app.use("/api/health", healthRoutes);
// Standalone Member C route mount; final team integration will mount under /api/admin.
app.use("/api/admin/questions", adminQuestionRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

async function startServer() {
  try {
    await mongoose.connect(mongoUri);
    app.listen(port, () => {
      console.log(`Backend API running on port ${port}`);
    });
  } catch (error) {
    console.error("Failed to start backend API:", error.message);
    process.exit(1);
  }
}

startServer();
