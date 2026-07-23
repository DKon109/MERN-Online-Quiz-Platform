import { test } from "node:test";
import assert from "node:assert/strict";

import { sendSuccess, sendError } from "../utils/envelope.js";

/** Minimal Express-like response stub. */
function mockRes() {
  return {
    statusCode: null,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
}

test("sendSuccess wraps data in the success envelope with default 200", () => {
  const res = mockRes();
  sendSuccess(res, { ok: true });
  assert.equal(res.statusCode, 200);
  assert.deepEqual(res.body, { success: true, data: { ok: true } });
});

test("sendSuccess honours a custom status code", () => {
  const res = mockRes();
  sendSuccess(res, { id: "abc" }, 201);
  assert.equal(res.statusCode, 201);
  assert.deepEqual(res.body, { success: true, data: { id: "abc" } });
});

test("sendError formats a string error with default 400", () => {
  const res = mockRes();
  sendError(res, "Bad input");
  assert.equal(res.statusCode, 400);
  assert.deepEqual(res.body, { success: false, error: "Bad input" });
});

test("sendError extracts message from Error objects and honours status", () => {
  const res = mockRes();
  sendError(res, new Error("Not found"), 404);
  assert.equal(res.statusCode, 404);
  assert.deepEqual(res.body, { success: false, error: "Not found" });
});

test("sendError falls back to a generic message for malformed errors", () => {
  const res = mockRes();
  sendError(res, {}, 500);
  assert.equal(res.statusCode, 500);
  assert.deepEqual(res.body, { success: false, error: "Request failed" });
});
