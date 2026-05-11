import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { z } from "zod";

import { User } from "../models/User.js";
import { sendSuccess, sendError } from "../utils/envelope.js";

const registerSchema = z.object({
  username: z.string().trim().min(3).max(30),
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(8),
});

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email(),
  password: z.string().min(1),
});

function signToken(user) {
  return jwt.sign(
    { id: user._id.toString(), username: user.username, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || "1d" }
  );
}

function publicUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    role: user.role,
  };
}

export async function register(req, res) {
  const parsed = registerSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, parsed.error.issues[0]?.message || "Validation failed", 400);
  }
  const { username, email, password } = parsed.data;

  try {
    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return sendError(res, "User with given email or username already exists", 409);
    }

    const passwordHash = await bcrypt.hash(password, 10);
    const user = await User.create({ username, email, passwordHash });
    const token = signToken(user);

    return sendSuccess(res, { token, user: publicUser(user) }, 201);
  } catch (err) {
    return sendError(res, err.message || "Failed to register user", 500);
  }
}

export async function login(req, res) {
  const parsed = loginSchema.safeParse(req.body);
  if (!parsed.success) {
    return sendError(res, "Validation failed", 400);
  }
  const { email, password } = parsed.data;

  try {
    const user = await User.findOne({ email });
    if (!user) {
      return sendError(res, "Invalid credentials", 401);
    }

    const isMatch = await bcrypt.compare(password, user.passwordHash);
    if (!isMatch) {
      return sendError(res, "Invalid credentials", 401);
    }

    const token = signToken(user);
    return sendSuccess(res, { token, user: publicUser(user) });
  } catch (err) {
    return sendError(res, err.message || "Failed to login", 500);
  }
}

export async function me(req, res) {
  try {
    const user = await User.findById(req.user.id).select("-passwordHash");
    if (!user) {
      return sendError(res, "User not found", 404);
    }
    return sendSuccess(res, { user });
  } catch (err) {
    return sendError(res, err.message || "Failed to fetch user", 500);
  }
}
