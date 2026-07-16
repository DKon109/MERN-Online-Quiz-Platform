import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useReducer,
  useRef,
  useState,
} from "react";
import { apiFetch } from "../api/api.js";

const QuizContext = createContext(null);

/** Align with backend Question.timeLimit (seconds). */
function resolveTimeLimitSeconds(question) {
  const raw = Number(question?.timeLimit);
  if (!Number.isFinite(raw)) return 30;
  return Math.min(120, Math.max(5, Math.floor(raw)));
}

const initialState = {
  questions: [],
  stepIndex: 0,
  /** Locked choices: questionId -> option index (cannot change after confirm). */
  confirmedAnswers: {},
  /** Seconds remaining when each answer was confirmed: questionId -> number. */
  timedAnswers: {},
  /** Tentative choice for the current step only. */
  currentDraft: undefined,
  result: null,
  loading: false,
  submitting: false,
  error: "",
};

function quizReducer(state, action) {
  switch (action.type) {
    case "LOAD_START":
      return { ...initialState, loading: true, error: "" };
    case "LOAD_SUCCESS":
      return {
        ...state,
        loading: false,
        questions: action.questions,
        stepIndex: 0,
        confirmedAnswers: {},
        timedAnswers: {},
        currentDraft: undefined,
        error: "",
        result: null,
      };
    case "LOAD_ERROR":
      return { ...state, loading: false, error: action.message };
    case "SELECT_ANSWER":
      if (action.questionId !== state.questions[state.stepIndex]?.id) {
        return state;
      }
      return { ...state, currentDraft: action.selectedAnswer, error: "" };
    case "CONFIRM_ADVANCE":
      return {
        ...state,
        confirmedAnswers: action.confirmedAnswers,
        timedAnswers: action.timedAnswers,
        stepIndex: action.nextStepIndex,
        currentDraft: undefined,
        error: "",
      };
    case "LOCK_ALL_FOR_SUBMIT":
      return {
        ...state,
        confirmedAnswers: action.confirmedAnswers,
        timedAnswers: action.timedAnswers,
        stepIndex: state.questions.length,
        currentDraft: undefined,
        error: "",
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
  const stateRef = useRef(state);
  stateRef.current = state;

  const [questionTimer, setQuestionTimer] = useState({ questionId: null, deadlineAt: 0 });
  const [tick, setTick] = useState(0);
  const expiryHandledRef = useRef(false);

  const startQuiz = async () => {
    dispatch({ type: "LOAD_START" });
    try {
      const response = await apiFetch("/quiz/session");
      dispatch({ type: "LOAD_SUCCESS", questions: response.data?.questions ?? [] });
    } catch (error) {
      dispatch({ type: "LOAD_ERROR", message: error.message || "Failed to load quiz session" });
    }
  };

  const submitQuiz = useCallback(async (confirmedAnswers, timedAnswers) => {
    const s = stateRef.current;
    const answers = s.questions.map((question) => ({
      questionId: question.id,
      selectedAnswer: confirmedAnswers[question.id],
      secondsRemaining: timedAnswers?.[question.id] ?? 0,
    }));

    if (answers.some((entry) => entry.selectedAnswer === undefined)) {
      dispatch({ type: "SUBMIT_ERROR", message: "Missing answers for one or more questions." });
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
  }, [dispatch]);

  const total = state.questions.length;
  const currentQuestion = state.stepIndex < total ? state.questions[state.stepIndex] : null;
  const isLastStep = total > 0 && state.stepIndex === total - 1;
  const awaitingSubmitPhase = total > 0 && state.stepIndex >= total && !state.result;
  const allLocked =
    total > 0 &&
    state.questions.every((q) => Object.prototype.hasOwnProperty.call(state.confirmedAnswers, q.id));

  const currentQuestionId = currentQuestion?.id;
  const secondsLeft = useMemo(() => {
    if (!currentQuestionId) return 0;
    if (questionTimer.questionId !== currentQuestionId || questionTimer.deadlineAt <= 0) return 0;
    return Math.max(0, Math.ceil((questionTimer.deadlineAt - Date.now()) / 1000));
  }, [currentQuestionId, questionTimer.questionId, questionTimer.deadlineAt, tick]);

  useEffect(() => {
    if (!currentQuestion) return;
    expiryHandledRef.current = false;
    const limit = resolveTimeLimitSeconds(currentQuestion);
    setQuestionTimer({
      questionId: currentQuestion.id,
      deadlineAt: Date.now() + limit * 1000,
    });
  }, [currentQuestion?.id, currentQuestion?.timeLimit]);

  useEffect(() => {
    if (!currentQuestion || !questionTimer.questionId || questionTimer.deadlineAt <= 0) return;
    const id = setInterval(() => setTick((n) => n + 1), 250);
    return () => clearInterval(id);
  }, [currentQuestion?.id, questionTimer.questionId, questionTimer.deadlineAt]);

  const runConfirm = useCallback(
    async (selectedAnswer, secondsLeft) => {
      const s = stateRef.current;
      if (s.submitting) return;
      const len = s.questions.length;
      const cq = s.stepIndex < len ? s.questions[s.stepIndex] : null;
      if (!cq) return;

      const isLast = s.stepIndex === len - 1;
      const nextConfirmed = {
        ...s.confirmedAnswers,
        [cq.id]: selectedAnswer,
      };
      const nextTimed = {
        ...s.timedAnswers,
        [cq.id]: Math.max(0, Math.floor(secondsLeft ?? 0)),
      };

      if (!isLast) {
        dispatch({
          type: "CONFIRM_ADVANCE",
          confirmedAnswers: nextConfirmed,
          timedAnswers: nextTimed,
          nextStepIndex: s.stepIndex + 1,
        });
        return;
      }

      dispatch({ type: "LOCK_ALL_FOR_SUBMIT", confirmedAnswers: nextConfirmed, timedAnswers: nextTimed });
      await submitQuiz(nextConfirmed, nextTimed);
    },
    [dispatch, submitQuiz]
  );

  useEffect(() => {
    if (!currentQuestionId || questionTimer.questionId !== currentQuestionId) return;
    if (secondsLeft > 0) return;
    if (expiryHandledRef.current) return;
    expiryHandledRef.current = true;
    const expectedId = currentQuestionId;
    const pick = stateRef.current.currentDraft ?? 0;
    void (async () => {
      const s = stateRef.current;
      const cq = s.stepIndex < s.questions.length ? s.questions[s.stepIndex] : null;
      if (!cq || cq.id !== expectedId) return;
      // Timer expired → 0 seconds remaining
      await runConfirm(pick, 0);
    })();
  }, [tick, currentQuestionId, questionTimer.questionId, secondsLeft, runConfirm]);

  const handleConfirmAnswer = async () => {
    if (state.submitting) return;
    if (!currentQuestion) return;
    if (state.currentDraft === undefined) {
      dispatch({ type: "SUBMIT_ERROR", message: "Select an answer before confirming." });
      return;
    }
    expiryHandledRef.current = true;
    await runConfirm(state.currentDraft, secondsLeft);
  };

  const handleRetrySubmit = () => {
    if (!allLocked) return;
    submitQuiz(state.confirmedAnswers, state.timedAnswers);
  };

  const timerUrgent = secondsLeft > 0 && secondsLeft <= 5;
  const currentTimeLimit = currentQuestion ? resolveTimeLimitSeconds(currentQuestion) : 30;
  const timerPercent = currentTimeLimit > 0 ? Math.min(100, Math.round((secondsLeft / currentTimeLimit) * 100)) : 0;

  return (
    <section className="user-page quiz-page">
      <h2>Quiz</h2>
      {!state.questions.length && !state.loading && (
        <button className="primary-action" type="button" onClick={startQuiz} disabled={state.loading}>
          Start Quiz
        </button>
      )}

      {state.loading && <p>Loading…</p>}

      {!!state.questions.length && !state.result && currentQuestion && (
        <>
          <p style={{ marginBottom: "0.35rem", color: "var(--text-muted)" }}>
            Question {state.stepIndex + 1} of {total}
          </p>

          {/* Timer progress bar */}
          <div
            style={{
              width: "100%",
              height: "8px",
              background: "var(--border)",
              borderRadius: "4px",
              overflow: "hidden",
              marginBottom: "0.35rem",
            }}
            role="progressbar"
            aria-valuenow={secondsLeft}
            aria-valuemin={0}
            aria-valuemax={currentTimeLimit}
            aria-label="Time remaining"
          >
            <div
              style={{
                height: "100%",
                width: `${timerPercent}%`,
                background: timerUrgent ? "var(--error)" : "var(--link)",
                borderRadius: "4px",
                transition: "width 0.25s linear, background-color 0.3s ease",
              }}
            />
          </div>

          <p
            style={{
              marginBottom: "0.5rem",
              fontWeight: 600,
              color: timerUrgent ? "var(--error)" : "var(--text)",
            }}
            aria-live="polite"
          >
            Time left: {secondsLeft}s
          </p>
          <p style={{ marginBottom: "0.75rem", fontSize: "0.9rem", color: "var(--text-muted)" }}>
            When time runs out, your current choice is locked in. If you have not selected one, the first option is
            applied so the quiz can continue.
          </p>
          <article className="quiz-question" style={{ margin: "0.75rem 0" }}>
            <h3>
              Q{state.stepIndex + 1}. {currentQuestion.text}
            </h3>
            {currentQuestion.options.map((option, optionIndex) => {
              const shapes = ["▲", "◆", "●", "■"];
              const isSelected = state.currentDraft === optionIndex;
              return (
                <label
                  className={`quiz-option${isSelected ? " selected" : ""}`}
                  key={`${currentQuestion.id}-${optionIndex}`}
                >
                  <input
                    type="radio"
                    name={currentQuestion.id}
                    value={optionIndex}
                    checked={isSelected}
                    onChange={() =>
                      dispatch({
                        type: "SELECT_ANSWER",
                        questionId: currentQuestion.id,
                        selectedAnswer: optionIndex,
                      })
                    }
                  />
                  <span className="option-shape">{shapes[optionIndex % shapes.length]}</span>
                  {option}
                </label>
              );
            })}
          </article>
          <button className="primary-action" type="button" onClick={handleConfirmAnswer} disabled={state.submitting}>
            {state.submitting ? "Submitting…" : isLastStep ? "Confirm final answer & submit" : "Confirm answer"}
          </button>
        </>
      )}

      {awaitingSubmitPhase && (
        <div style={{ marginTop: "0.5rem" }}>
          {state.submitting && <p>Submitting quiz…</p>}
          {!state.submitting && state.error && (
            <>
              <p style={{ color: "var(--error)" }}>{state.error}</p>
              <button type="button" onClick={handleRetrySubmit}>
                Retry submit
              </button>
            </>
          )}
        </div>
      )}

      {state.result && (
        <div className="quiz-result" style={{ marginTop: "0.75rem" }}>
          <p>
            Correct answers: {state.result.baseScore} / {state.result.total}
          </p>
          <p>
            Time bonus: +{state.result.timeBonus?.toFixed(2) ?? "0.00"}
          </p>
          <p style={{ fontWeight: 600 }}>
            Final score: {state.result.score?.toFixed(2) ?? state.result.baseScore}
          </p>
          <button className="primary-action" type="button" onClick={startQuiz} disabled={state.loading}>
            {state.loading ? "Loading…" : "Play again"}
          </button>
        </div>
      )}

      {state.error && !awaitingSubmitPhase && <p style={{ color: "var(--error)", marginTop: "0.75rem" }}>{state.error}</p>}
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
