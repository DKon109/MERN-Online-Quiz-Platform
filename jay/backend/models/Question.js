import mongoose from "mongoose";

/**
 * Core shape: 4 options, one correct index (0–3).
 *
 * Variation (Timed questions):
 *   - `timeLimit` is the per-question countdown in seconds.
 *   - Range 5–120 keeps it tight enough to feel like a timed quiz
 *     while still readable by the player.
 *   - Defaults to 30 seconds when an admin omits the field.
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
    timeLimit: {
      type: Number,
      min: 5,
      max: 120,
      default: 30,
    },
  },
  { timestamps: true },
);

export const Question = mongoose.model("Question", questionSchema);
