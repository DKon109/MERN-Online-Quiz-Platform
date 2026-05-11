import mongoose from "mongoose";
import { z } from "zod";

const objectIdString = z
  .string()
  .trim()
  .refine((id) => mongoose.Types.ObjectId.isValid(id), { message: "Invalid questionId" });

const answerEntrySchema = z.object({
  questionId: objectIdString,
  selectedAnswer: z.coerce.number().int().min(0).max(3),
});

/**
 * POST /api/quiz/submit body — server-side validation (assignment requirement).
 */
export const quizSubmitBodySchema = z
  .object({
    answers: z.array(answerEntrySchema).min(1, "answers must be a non-empty array"),
  })
  .superRefine((body, ctx) => {
    const ids = body.answers.map((a) => a.questionId);
    const unique = new Set(ids);
    if (unique.size !== ids.length) {
      ctx.addIssue({
        code: z.ZodIssueCode.custom,
        message: "Duplicate questionId in answers",
        path: ["answers"],
      });
    }
  });

export function formatZodError(error) {
  return error.errors.map((e) => e.message).join("; ") || "Validation failed";
}
