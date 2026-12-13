import test from "node:test";
import assert from "node:assert/strict";
import {
  isFirestorePermissionError,
  isFirestoreQuotaError,
  isTransientFirestoreUnavailableError,
  parseFirestoreErrorInfo,
} from "./firestoreErrors";

test("detects raw FirebaseError with unavailable code as transient", () => {
  const err = Object.assign(
    new Error("The operation could not be completed"),
    { code: "unavailable" },
  );
  assert.equal(isTransientFirestoreUnavailableError(err), true);
  assert.equal(isFirestorePermissionError(err), false);
  assert.equal(isFirestoreQuotaError(err), false);
});

test("detects wrapped handleFirestoreError JSON offline messages as transient", () => {
  const wrapped = new Error(
    JSON.stringify({
      error: "Failed to get document because the client is offline.",
      operationType: "get",
      path: "users/user_1",
      authInfo: { userId: "user_1" },
    }),
  );
  const parsed = parseFirestoreErrorInfo(wrapped);
  assert.equal(parsed?.operationType, "get");
  assert.equal(isTransientFirestoreUnavailableError(wrapped), true);
});

test("detects WebChannel unavailable message as transient", () => {
  const err = new Error(
    "FirebaseError: [code=unavailable]: The operation could not be completed",
  );
  assert.equal(isTransientFirestoreUnavailableError(err), true);
});

test("does not classify permission-denied or quota errors as transient", () => {
  const permErr = new Error(
    JSON.stringify({
      error: "Missing or insufficient permissions.",
      operationType: "list",
      path: "users/user_1/accounts",
    }),
  );
  assert.equal(isFirestorePermissionError(permErr), true);
  assert.equal(isTransientFirestoreUnavailableError(permErr), false);

  const quotaErr = new Error(
    JSON.stringify({
      error:
        "Quota exceeded for quota metric 'Free daily read units per project (free tier database)'",
      operationType: "get",
      path: "users/user_1",
    }),
  );
  assert.equal(isFirestoreQuotaError(quotaErr), true);
  assert.equal(isTransientFirestoreUnavailableError(quotaErr), false);
});
