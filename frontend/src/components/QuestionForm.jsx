import { zodResolver } from "@hookform/resolvers/zod";
import React, { useEffect } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

// Frontend validation mirrors the backend Question schema for fast feedback.
const questionSchema = z.object({
  text: z.string().trim().min(1, "Question text is required"),
  questionCategory: z.string().trim().min(1, "Question category is required"),
  options: z
    .array(z.string().trim().min(1, "Option is required"))
    .length(4, "Exactly 4 options are required")
    .superRefine((options, context) => {
      const seenOptions = new Map();

      // Treat case and surrounding whitespace as irrelevant when checking duplicates.
      options.forEach((option, index) => {
        const normalizedOption = option.trim().toLowerCase();

        if (seenOptions.has(normalizedOption)) {
          context.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Options must be unique",
            path: [index]
          });
        }

        seenOptions.set(normalizedOption, index);
      });
    }),
  correctIndex: z.coerce
    .number()
    .int("Correct answer must be an integer")
    .min(0, "Correct answer must be between 0 and 3")
    .max(3, "Correct answer must be between 0 and 3"),
  timeLimit: z.coerce
    .number()
    .int("Time limit must be an integer")
    .min(5, "Time limit must be at least 5 seconds")
    .max(120, "Time limit must be at most 120 seconds"),
  active: z.boolean()
});

const defaultValues = {
  text: "",
  questionCategory: "General",
  options: ["", "", "", ""],
  correctIndex: 0,
  timeLimit: 30,
  active: true
};

// Reused for both create and edit mode. Parent decides whether to POST or PUT.
export default function QuestionForm({
  editingQuestion,
  isSubmitting,
  onCancelEdit,
  onSubmit
}) {
  const {
    formState: { errors },
    handleSubmit,
    register,
    reset
  } = useForm({
    defaultValues,
    resolver: zodResolver(questionSchema)
  });

  useEffect(() => {
    if (editingQuestion) {
      // When editing, pre-fill the form with the selected table row.
      reset({
        text: editingQuestion.text || "",
        questionCategory: editingQuestion.questionCategory || "General",
        options: editingQuestion.options || ["", "", "", ""],
        correctIndex: editingQuestion.correctIndex ?? 0,
        timeLimit: editingQuestion.timeLimit ?? 30,
        active: editingQuestion.active ?? true
      });
      return;
    }

    // Leaving edit mode returns the form to a blank create state.
    reset(defaultValues);
  }, [editingQuestion, reset]);

  async function submitForm(values) {
    await onSubmit(values);
    if (!editingQuestion) {
      reset(defaultValues);
    }
  }

  return (
    <form className="admin-card question-form" onSubmit={handleSubmit(submitForm)}>
      <div className="section-heading">
        <div>
          <h2>{editingQuestion ? "Edit Question" : "Create Question"}</h2>
          <p>Manage question content, category, answer, timer, and status.</p>
        </div>
        {editingQuestion && (
          <button className="button secondary" type="button" onClick={onCancelEdit}>
            Cancel
          </button>
        )}
      </div>

      <label className="field">
        <span>Question text</span>
        <textarea rows="3" {...register("text")} />
        {errors.text && <small>{errors.text.message}</small>}
      </label>

      <div className="form-grid">
        <label className="field">
          <span>Category</span>
          <input {...register("questionCategory")} />
          {errors.questionCategory && <small>{errors.questionCategory.message}</small>}
        </label>

        <label className="field">
          <span>Time limit</span>
          <input type="number" min="5" max="120" {...register("timeLimit")} />
          {errors.timeLimit && <small>{errors.timeLimit.message}</small>}
        </label>
      </div>

      <fieldset className="options-fieldset">
        <legend>Options</legend>
        {[0, 1, 2, 3].map((index) => (
          <label className="field" key={index}>
            <span>Option {index + 1}</span>
            <input {...register(`options.${index}`)} />
            {errors.options?.[index] && <small>{errors.options[index].message}</small>}
          </label>
        ))}
      </fieldset>

      <div className="form-grid">
        <label className="field">
          <span>Correct answer</span>
          <select {...register("correctIndex")}>
            <option value={0}>Option 1</option>
            <option value={1}>Option 2</option>
            <option value={2}>Option 3</option>
            <option value={3}>Option 4</option>
          </select>
          {errors.correctIndex && <small>{errors.correctIndex.message}</small>}
        </label>

        <label className="checkbox-field">
          <input type="checkbox" {...register("active")} />
          <span>Active question</span>
        </label>
      </div>

      <button className="button primary" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Saving..." : editingQuestion ? "Save Changes" : "Create Question"}
      </button>
    </form>
  );
}
