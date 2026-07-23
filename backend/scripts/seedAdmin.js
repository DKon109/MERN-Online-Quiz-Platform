import "dotenv/config";
import bcrypt from "bcryptjs";
import mongoose from "mongoose";

import { connectDB } from "../config/db.js";
import { User } from "../models/User.js";

const DEFAULT_ADMIN_EMAIL = "admin@example.com";
const DEFAULT_ADMIN_PASSWORD = "Admin123456!";
const SALT_ROUNDS = 10;

async function main() {
  const email = (process.env.ADMIN_EMAIL?.trim() || DEFAULT_ADMIN_EMAIL).toLowerCase();
  const password = process.env.ADMIN_PASSWORD || DEFAULT_ADMIN_PASSWORD;
  const passwordHash = await bcrypt.hash(password, SALT_ROUNDS);
  const username = email.split("@")[0] || "admin";

  await connectDB();

  const user = await User.findOneAndUpdate(
    { email },
    {
      $set: {
        passwordHash,
        role: "admin",
      },
      $setOnInsert: {
        username,
        email,
      },
    },
    {
      new: true,
      runValidators: true,
      setDefaultsOnInsert: true,
      upsert: true,
    }
  );

  console.log(`Admin user seeded successfully: ${user.email}`);
  await mongoose.disconnect();
}

main().catch(async (err) => {
  console.error(err);
  await mongoose.disconnect().catch(() => {});
  process.exit(1);
});
