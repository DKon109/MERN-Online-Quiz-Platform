import { createContext, useContext, useMemo, useReducer } from "react";
import { apiFetch } from "../api/api.js";

const QuizContext = createContext(null);

const initialState = {
  questions: [],
  answers: {},
  result: null,
  loading: false,
  submitting: false,
  error: "",
};

function quizReducer(state, action) {
  switch (action.type) {
    case "LOAD_START":
      return { ...state, loading: true, error: "", result: null };
    case "LOAD_SUCCESS":
      return { ...state, loading: false, questions: action.questions, answers: {}, error: "", result: null };
    case "LOAD_ERROR":
      return { ...state, loading: false, error: action.message };
    case "SELECT_ANSWER":
      return {
        ...state,
        answers: {
          ...state.answers,
          [action.questionId]: action.selectedAnswer,
        },
      };
    case "SUBMIT_START":
      return { ...state, submitting: true, error: "" };
    case "SUBMIT_SUCCESS":
      return { ...state, submitting: false, result: action.result };
    case "SUBMIT_ERROR":
      return { ...state, submitting: false, error: action.message };
    default:
      return state;
  }
}

function useQuiz() {
  const value = useContext(QuizContext);
  if (!value) {
    throw new Error("useQuiz must be used within QuizProvider");
  }
  return value;
}

function QuizProvider({ children }) {
  const [state, dispatch] = useReducer(quizReducer, initialState);

  const value = useMemo(
    () => ({
      state,
      dispatch,
    }),
    [state]
  );

  return <QuizContext.Provider value={value}>{children}</QuizContext.Provider>;
}

function QuizContent() {
  const { state, dispatch } = useQuiz();

  const startQuiz = async () => {
    dispatch({ type: "LOAD_START" });
    try {
      const response = await apiFetch("/quiz/session");
      dispatch({ type: "LOAD_SUCCESS", questions: response.data?.questions ?? [] });
    } catch (error) {
      dispatch({ type: "LOAD_ERROR", message: error.message || "Failed to load quiz session" });
    }
  };

  const submitQuiz = async () => {
    const answers = state.questions.map((question) => ({
      questionId: question.id,
      selectedAnswer: state.answers[question.id],
    }));

    if (answers.some((entry) => entry.selectedAnswer === undefined)) {
      dispatch({ type: "SUBMIT_ERROR", message: "Please answer all questions before submitting." });
      return;
    }

    dispatch({ type: "SUBMIT_START" });
    try {
      const response = await apiFetch("/quiz/submit", {
        method: "POST",
        body: JSON.stringify({ answers }),
      });
      dispatch({ type: "SUBMIT_SUCCESS", result: response.data });
      window.dispatchEvent(new CustomEvent("quiz:submitted", { detail: response.data }));
    } catch (error) {
      dispatch({ type: "SUBMIT_ERROR", message: error.message || "Failed to submit quiz" });
    }
  };

  return (
    <section>
      <h2>Quiz</h2>
      {!state.questions.length && (
        <button type="button" onClick={startQuiz} disabled={state.loading}>
          {state.loading ? "Loading..." : "Start Quiz"}
        </button>
      )}

      {state.questions.map((question, index) => (
        <article key={question.id} style={{ margin: "0.75rem 0" }}>
          <h3>
            Q{index + 1}. {question.text}
          </h3>
          {question.options.map((option, optionIndex) => (
            <label key={`${question.id}-${optionIndex}`} style={{ display: "block", margin: "0.25rem 0" }}>
              <input
                type="radio"
                name={question.id}
                value={optionIndex}
                checked={state.answers[question.id] === optionIndex}
                onChange={() =>
                  dispatch({
                    type: "SELECT_ANSWER",
                    questionId: question.id,
                    selectedAnswer: optionIndex,
                  })
                }
              />{" "}
              {option}
            </label>
          ))}
        </article>
      ))}

      {!!state.questions.length && (
        <button type="button" onClick={submitQuiz} disabled={state.submitting}>
          {state.submitting ? "Submitting..." : "Submit Attempt"}
        </button>
      )}

      {state.result && (
        <p style={{ marginTop: "0.75rem" }}>
          Score: {state.result.score} / {state.result.total}
        </p>
      )}
      {state.error && <p style={{ color: "crimson", marginTop: "0.75rem" }}>{state.error}</p>}
    </section>
  );
}

export default function Quiz() {
  return (
    <QuizProvider>
      <QuizContent />
    </QuizProvider>
  );
}
