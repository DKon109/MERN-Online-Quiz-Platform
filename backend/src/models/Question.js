import mongoose from "mongoose";

const { Schema } = mongoose;

// Shared question contract used by Admin and Quiz features.
// `timeLimit` supports the team's Timed Questions variation.
const questionSchema = new Schema(
  {
    text: {
      type: String,
      required: [true, "Question text is required"],
      trim: true
    },
    questionCategory: {
      type: String,
      required: [true, "Question category is required"],
      trim: true,
      default: "General"
    },
    options: {
      type: [String],
      required: [true, "Options are required"],
      validate: [
        // The assignment requires exactly 4 options per question.
        {
          validator(options) {
            return Array.isArray(options) && options.length === 4;
          },
          message: "Question must have exactly 4 options"
        },
        // Empty option text is rejected on the server even if the frontend misses it.
        {
          validator(options) {
            return options.every((option) => option.trim().length > 0);
          },
          message: "Each option is required"
        }
      ]
    },
    correctIndex: {
      type: Number,
      required: [true, "Correct answer is required"],
      min: [0, "Correct answer must be between 0 and 3"],
      max: [3, "Correct answer must be between 0 and 3"],
      validate: {
        validator: Number.isInteger,
        message: "Correct answer must be an integer"
      }
    },
    timeLimit: {
      type: Number,
      default: 30,
      min: [5, "Time limit must be at least 5 seconds"],
      max: [300, "Time limit must be at most 300 seconds"],
      validate: {
        validator: Number.isInteger,
        message: "Time limit must be an integer"
      }
    },
    active: {
      type: Boolean,
      default: true
    }
  },
  {
    timestamps: true
  }
);

const Question = mongoose.model("Question", questionSchema);

export default Question;
