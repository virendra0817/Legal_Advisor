import test from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { safeErrorDetails, logError, logWarning } from "../utils/safeLog.js";

test("log metadata excludes secrets, raw requests, responses and legal content", () => {
  const secret = "example-credential-not-real";
  const privateText = "example-private-consultation";
  const error = {
    name: "Error",
    code: "ECONNREFUSED",
    statusCode: 503,
    message: secret,
    stack: privateText,
    request: { headers: { Authorization: secret }, body: privateText },
    response: { status: 503, data: privateText },
  };
  assert.deepEqual(safeErrorDetails(error), {
    name: "Error", code: "ECONNREFUSED", status: 503,
  });
  const calls = [];
  const originalError = console.error;
  const originalWarn = console.warn;
  try {
    console.error = console.warn = (...args) => calls.push(args);
    logError("Request failed", error);
    logWarning("Optional step failed", error);
  } finally {
    console.error = originalError;
    console.warn = originalWarn;
  }
  assert.equal(calls.length, 2);
  assert.doesNotMatch(JSON.stringify(calls), /example-credential|example-private/);
});

test("untrusted error metadata is not copied into logs", () => {
  assert.deepEqual(safeErrorDetails({
    name: "private-name", code: "secret-code", status: "401-secret",
    message: "secret-message",
  }), {});
  assert.deepEqual(safeErrorDetails(null), {});
  assert.deepEqual(safeErrorDetails("rejected with private data"), {});
  assert.deepEqual(safeErrorDetails({ name: "TypeError", response: { status: 429 } }), {
    name: "TypeError", status: 429,
  });
});

const read = (relative) => readFileSync(new URL(relative, import.meta.url), "utf8");

test("server loads environment before services and never dumps config", () => {
  const server = read("../server.js");
  assert.match(server, /^import "dotenv\/config";/);
  assert.doesNotMatch(server, /dotenv result|console\.log\(.*MISTRAL_API_KEY/);
  assert.match(server, /morgan\(":method :status :response-time ms"/);
  assert.doesNotMatch(server, /morgan\("(?:combined|dev)"/);
  assert.doesNotMatch(read("../services/mistralClient.js"), /MISTRAL_API_KEY\.slice|console\.log\(/);
});

test("consultation contents are not dumped in frontend or backend", () => {
  assert.doesNotMatch(read("../controllers/consultationController.js"), /console\.log\(/);
  assert.doesNotMatch(read("../../frontend/src/hooks/useConsultation.js"), /console\.log\(/);
});
