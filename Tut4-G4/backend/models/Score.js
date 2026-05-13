import mongoose from "mongoose";

const answerEntrySchema = new mongoose.Schema(
  {
    questionId: { type: mongoose.Schema.Types.ObjectId, ref: "Question", required: true },
    selectedAnswer: { type: Number, required: true, min: 0, max: 3 },
    isCorrect: { type: Boolean, required: true },
    /**
     * Seconds remaining on the countdown when the player confirmed this answer.
     * 0 if the timer expired before confirmation (auto-advance).
     * Stored after server-side clamping to the question's timeLimit.
     */
    secondsRemaining: { type: Number, required: true, min: 0, default: 0 },
  },
  { _id: false }
);

const scoreSchema = new mongoose.Schema(
  {
    userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
    /** Correctness points: +1 per correct answer. */
    baseScore: { type: Number, required: true, min: 0 },
    /**
     * Time bonus for the whole quiz: 0.00–1.00.
     * Formula: min(1, totalSecondsRemaining / totalSecondsAllotted), rounded to 2 dp.
     * Only awarded when the player answered at least one question in time.
     */
    timeBonus: { type: Number, required: true, min: 0, max: 1, default: 0 },
    /** Final score = baseScore + timeBonus. Used for leaderboard ordering. */
    score: { type: Number, required: true, min: 0 },
    answers: { type: [answerEntrySchema], required: true },
  },
  { timestamps: true }
);

export const Score = mongoose.model("Score", scoreSchema);
