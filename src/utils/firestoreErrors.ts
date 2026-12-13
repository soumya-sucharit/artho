import type { FirestoreErrorInfo } from "../firebase";

export function parseFirestoreErrorInfo(
  error: unknown,
): Partial<FirestoreErrorInfo> | null {
  const message =
    error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : null;
  if (!message) {
    return null;
  }

  try {
    const parsed = JSON.parse(message) as unknown;
    if (
      parsed &&
      typeof parsed === "object" &&
      "error" in parsed &&
      typeof (parsed as { error?: unknown }).error === "string"
    ) {
      return parsed as Partial<FirestoreErrorInfo>;
    }
  } catch {
    // Non-JSON error message
  }

  return null;
}

function extractRawCodeAndMessage(error: unknown): {
  code: string;
  message: string;
} {
  const parsed = parseFirestoreErrorInfo(error);
  const directCode =
    error &&
    typeof error === "object" &&
    "code" in error &&
    typeof (error as { code?: unknown }).code === "string"
      ? (error as { code: string }).code
      : "";

  const message = parsed?.error
    ? parsed.error
    : error instanceof Error
      ? error.message
      : typeof error === "string"
        ? error
        : "";

  return {
    code: directCode.toLowerCase(),
    message: message.toLowerCase(),
  };
}

export function isFirestorePermissionError(error: unknown): boolean {
  const { code, message } = extractRawCodeAndMessage(error);
  return (
    code === "permission-denied" ||
    message.includes("missing or insufficient permissions") ||
    message.includes("permission_denied") ||
    message.includes("permission-denied")
  );
}

export function isFirestoreQuotaError(error: unknown): boolean {
  const { code, message } = extractRawCodeAndMessage(error);
  return (
    code === "resource-exhausted" || message.includes("quota exceeded")
  );
}

export function isTransientFirestoreUnavailableError(error: unknown): boolean {
  if (!error) return false;
  if (isFirestorePermissionError(error) || isFirestoreQuotaError(error)) {
    return false;
  }

  const { code, message } = extractRawCodeAndMessage(error);
  if (code === "unavailable" || code === "aborted" || code === "deadline-exceeded") {
    return true;
  }

  return (
    message.includes("[code=unavailable]") ||
    message.includes("could not reach cloud firestore backend") ||
    message.includes("failed to get document because the client is offline") ||
    message.includes("the client is offline") ||
    message.includes("the operation could not be completed") ||
    message.includes("network-request-failed")
  );
}
