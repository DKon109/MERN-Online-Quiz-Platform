import "dotenv/config";
import mongoose from "mongoose";
import { connectDB } from "../config/db.js";
import { Question } from "../models/Question.js";

const MIN_ACTIVE_BEFORE_SKIP = 6;

const SEED_QUESTIONS = [
  { text: "[SEED] Capital of Australia?", options: ["Sydney", "Melbourne", "Canberra", "Brisbane"], correctIndex: 2 },
  { text: "[SEED] 2 + 2 equals?", options: ["3", "4", "5", "22"], correctIndex: 1 },
  { text: "[SEED] HTTP status for \"Not Found\"?", options: ["200", "301", "404", "500"], correctIndex: 2 },
  { text: "[SEED] Which is a NoSQL database?", options: ["PostgreSQL", "MongoDB", "SQLite", "MySQL"], correctIndex: 1 },
  { text: "[SEED] React is primarily a…?", options: ["Database", "UI library", "OS kernel", "CSS preprocessor"], correctIndex: 1 },
  { text: "[SEED] JWT stands for?", options: ["JSON Web Token", "Java Web Toolkit", "Joint Work Thread", "Just Write Tests"], correctIndex: 0 },
  { text: "[SEED] Default port in MERN examples for Express?", options: ["3000", "5000", "8080", "443"], correctIndex: 1 },
  { text: "[SEED] HTML means?", options: ["Hyper Text Markup Language", "High Transfer Main Link", "Home Tool Markup List", "Hyperlink Text Module Layer"], correctIndex: 0 },
  { text: "[SEED] CSS controls mainly…?", options: ["Server logic", "Styling and layout", "Database queries", "JWT signing"], correctIndex: 1 },
  { text: "[SEED] npm is a…?", options: ["Browser", "Package manager for Node", "Database", "Testing framework only"], correctIndex: 1 },
];

async function main() {
  if (!process.env.MONGO_URI) {
    console.error("MONGO_URI is not set. Copy backend/.env.example to backend/.env and set MONGO_URI.");
    process.exit(1);
  }

  await connectDB();

  const activeCount = await Question.countDocuments({ active: true });
  if (activeCount >= MIN_ACTIVE_BEFORE_SKIP) {
    console.log(`Skip seed: already ${activeCount} active questions (>= ${MIN_ACTIVE_BEFORE_SKIP}).`);
    await mongoose.disconnect();
    return;
  }

  const inserted = await Question.insertMany(SEED_QUESTIONS);
  console.log(`Inserted ${inserted.length} seed questions (tagged with [SEED] in text).`);
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
