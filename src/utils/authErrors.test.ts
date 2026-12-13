import test from "node:test";
import assert from "node:assert/strict";
import { formatAuthErrorMessage } from "./authErrors";

test("includes current hostname for auth/unauthorized-domain", () => {
  const msg = formatAuthErrorMessage(
    { code: "auth/unauthorized-domain" },
    "ais-shared-jycozrgnnxvtfeckuh5zvz-105588620255.asia-southeast1.run.app",
  );
  assert.match(
    msg,
    /ais-shared-jycozrgnnxvtfeckuh5zvz-105588620255\.asia-southeast1\.run\.app/,
  );
  assert.match(msg, /Authorized domains/);
});

test("falls back cleanly when hostname is unavailable", () => {
  const msg = formatAuthErrorMessage({ code: "auth/unauthorized-domain" });
  assert.match(msg, /This domain is not authorized for Google Sign-In/);
});

test("formats popup and network auth errors clearly", () => {
  assert.match(
    formatAuthErrorMessage({ code: "auth/popup-blocked" }),
    /Pop-up was blocked/,
  );
  assert.match(
    formatAuthErrorMessage({ code: "auth/network-request-failed" }),
    /Network connection failed/,
  );
});
