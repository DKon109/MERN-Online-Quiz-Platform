import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

const questionSchema = z.object({
    text: z.string().trim().min(1, "Question text is required"),
    options: z
        .array(z.string().trim().min(1, "Option is required"))
        .length(4, "Exactly 4 options are required")
        .superRefine((options, ctx) => {
            // Admin-created answers should be distinct to avoid ambiguous correct choices.
            const seen = new Map();
            options.forEach((value, index) => {
                const normalized = value.trim().toLowerCase();
                if (seen.has(normalized)) {
                    ctx.addIssue({
                        code: z.ZodIssueCode.custom,
                        message: "Options must be unique",
                        path: [index],
                    });
                }
                seen.set(normalized, index);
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
    active: z.boolean(),
});

const defaultValues = {
    text: "",
    options: ["", "", "", ""],
    correctIndex: 0,
    timeLimit: 30,
    active: true,
};

export default function QuestionForm({ editingQuestion, isSubmitting, onCancelEdit, onSubmit }) {
    const {
        register,
        handleSubmit,
        reset,
        formState: { errors },
    } = useForm({
        defaultValues,
        resolver: zodResolver(questionSchema),
    });

    useEffect(() => {
        if (editingQuestion) {
            // When editing, populate the form with the selected database record.
            reset({
                text: editingQuestion.text || "",
                options: editingQuestion.options || ["", "", "", ""],
                correctIndex: editingQuestion.correctIndex ?? 0,
                timeLimit: editingQuestion.timeLimit ?? 30,
                active: editingQuestion.active ?? true,
            });
            return;
        }

        // Returning to create mode clears any previous edit values.
        reset(defaultValues);
    }, [editingQuestion, reset]);

    async function submitForm(values) {
        await onSubmit(values);
        if (!editingQuestion) {
            // After creating, clear the form so the admin can enter the next question.
            reset(defaultValues);
        }
    }

    return (
        <form className="admin-card question-form" onSubmit={handleSubmit(submitForm)}>
            <div className="section-heading">
                <div>
                    <h2>{editingQuestion ? "Edit Question" : "Create Question"}</h2>
                    <p>Manage question content, timer, answer index, and status.</p>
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

            <fieldset className="options-fieldset">
                <legend>Options</legend>
                {Array.from({ length: 4 }).map((_, index) => (
                    <label className="field" key={index}>
                        <span>Option {index + 1}</span>
                        <input {...register(`options.${index}`)} />
                        {errors.options?.[index] && <small>{errors.options[index]?.message}</small>}
                    </label>
                ))}
            </fieldset>

            <div className="form-grid">
                <label className="field">
                    <span>Correct answer</span>
                    <select {...register("correctIndex")}>
                        {[0, 1, 2, 3].map((index) => (
                            <option key={index} value={index}>
                                Option {index + 1}
                            </option>
                        ))}
                    </select>
                    {errors.correctIndex && <small>{errors.correctIndex.message}</small>}
                </label>

                <label className="field">
                    <span>Time limit (seconds)</span>
                    <input type="number" {...register("timeLimit")} />
                    {errors.timeLimit && <small>{errors.timeLimit.message}</small>}
                </label>
            </div>

            <label className="checkbox-field">
                <input type="checkbox" {...register("active")} />
                <span>Active</span>
            </label>

            <button className="button primary" type="submit" disabled={isSubmitting}>
                {isSubmitting ? "Saving..." : editingQuestion ? "Update question" : "Create question"}
            </button>
        </form>
    );
}
