export function formatAuthErrorMessage(
  err: unknown,
  currentHostname?: string,
): string {
  if (err && typeof err === "object" && "code" in err) {
    const code = String((err as { code?: unknown }).code);
    if (code === "auth/popup-closed-by-user") {
      return "Sign-in window was closed before completing Google login.";
    }
    if (code === "auth/popup-blocked") {
      return "Pop-up was blocked by your browser. Please allow pop-ups for this site and try again.";
    }
    if (code === "auth/network-request-failed") {
      return "Network connection failed. Check your internet connection and retry.";
    }
    if (code === "auth/unauthorized-domain") {
      const cleanHost = currentHostname?.trim();
      if (cleanHost) {
        return `Domain "${cleanHost}" is not authorized for Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.`;
      }
      return "This domain is not authorized for Google Sign-In. Add it in Firebase Console → Authentication → Settings → Authorized domains.";
    }
  }
  return err instanceof Error
    ? err.message
    : "Could not complete Google Sign-In.";
}
