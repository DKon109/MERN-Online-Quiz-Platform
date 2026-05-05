import mongoose from "mongoose";

/**
 * Core shape: 4 options, one correct index (0–3).
 * Add fields for your group's approved variation (e.g. category, imageUrl, explanation).
 */
const questionSchema = new mongoose.Schema(
  {
    text: { type: String, required: true, trim: true },
    options: {
      type: [String],
      validate: {
        validator: (v) => Array.isArray(v) && v.length === 4,
        message: "Exactly 4 options required",
      },
    },
    correctIndex: { type: Number, required: true, min: 0, max: 3 },
    active: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export const Question = mongoose.model("Question", questionSchema);
