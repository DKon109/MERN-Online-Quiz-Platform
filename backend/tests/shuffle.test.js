import { test } from "node:test";
import assert from "node:assert/strict";

import { shuffleArray } from "../utils/shuffle.js";

test("shuffleArray returns a new array with the same elements", () => {
  const input = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10];
  const result = shuffleArray(input);

  assert.notStrictEqual(result, input, "must return a copy, not the same reference");
  assert.equal(result.length, input.length);
  assert.deepEqual([...result].sort((a, b) => a - b), input);
});

test("shuffleArray does not mutate the input array", () => {
  const input = ["a", "b", "c", "d"];
  const snapshot = [...input];
  shuffleArray(input);
  assert.deepEqual(input, snapshot);
});

test("shuffleArray actually permutes across many runs", () => {
  const input = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9];
  // With 100 runs of a 10-element shuffle, at least one permutation
  // differing from the identity is a statistical certainty.
  const changed = Array.from({ length: 100 }, () => shuffleArray(input)).some(
    (result) => result.some((value, index) => value !== input[index])
  );
  assert.equal(changed, true);
});

test("shuffleArray handles empty and single-element arrays", () => {
  assert.deepEqual(shuffleArray([]), []);
  assert.deepEqual(shuffleArray([42]), [42]);
});
