import { test } from "node:test";
import assert from "node:assert/strict";

import { quizSubmitBodySchema, formatZodError } from "../validation/quizSubmit.schema.js";

// Any 24-char hex string is a structurally valid Mongo ObjectId.
const idA = "0123456789abcdef01234567";
const idB = "89abcdef0123456789abcdef";

test("accepts a valid submission and defaults secondsRemaining to 0", () => {
  const result = quizSubmitBodySchema.safeParse({
    answers: [
      { questionId: idA, selectedAnswer: 2, secondsRemaining: 12 },
      { questionId: idB, selectedAnswer: 0 },
    ],
  });
  assert.equal(result.success, true);
  assert.equal(result.data.answers[0].secondsRemaining, 12);
  assert.equal(result.data.answers[1].secondsRemaining, 0);
});

test("coerces numeric strings for selectedAnswer", () => {
  const result = quizSubmitBodySchema.safeParse({
    answers: [{ questionId: idA, selectedAnswer: "3" }],
  });
  assert.equal(result.success, true);
  assert.equal(result.data.answers[0].selectedAnswer, 3);
});

test("rejects an invalid ObjectId", () => {
  const result = quizSubmitBodySchema.safeParse({
    answers: [{ questionId: "not-an-id", selectedAnswer: 1 }],
  });
  assert.equal(result.success, false);
  assert.match(formatZodError(result.error), /Invalid questionId/);
});

test("rejects selectedAnswer outside 0-3", () => {
  for (const bad of [-1, 4, 99]) {
    const result = quizSubmitBodySchema.safeParse({
      answers: [{ questionId: idA, selectedAnswer: bad }],
    });
    assert.equal(result.success, false, `selectedAnswer=${bad} must be rejected`);
  }
});

test("rejects secondsRemaining outside 0-120", () => {
  for (const bad of [-1, 121]) {
    const result = quizSubmitBodySchema.safeParse({
      answers: [{ questionId: idA, selectedAnswer: 1, secondsRemaining: bad }],
    });
    assert.equal(result.success, false, `secondsRemaining=${bad} must be rejected`);
  }
});

test("rejects duplicate questionIds", () => {
  const result = quizSubmitBodySchema.safeParse({
    answers: [
      { questionId: idA, selectedAnswer: 1 },
      { questionId: idA, selectedAnswer: 2 },
    ],
  });
  assert.equal(result.success, false);
  assert.match(formatZodError(result.error), /Duplicate questionId/);
});

test("rejects an empty answers array", () => {
  const result = quizSubmitBodySchema.safeParse({ answers: [] });
  assert.equal(result.success, false);
  assert.match(formatZodError(result.error), /non-empty/);
});
