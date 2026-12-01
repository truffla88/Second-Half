const CONNECTION_MESSAGE =
  "We can't reach the Second Half server right now. Check your internet connection and try again in a minute.";

/** True when a request never reached the server (offline, blocked, or the backend is down). */
export function isConnectionError(error: unknown) {
  const message = error instanceof Error ? error.message : String(error ?? "");
  return /failed to fetch|networkerror|load failed|network request failed/i.test(message);
}

/** A message people can act on, instead of raw errors like "Failed to fetch". */
export function friendlyError(error: unknown, fallback = "Something went wrong. Please try again.") {
  if (isConnectionError(error)) return CONNECTION_MESSAGE;
  if (error instanceof Error && error.message) return error.message;
  if (typeof error === "string" && error) return error;
  return fallback;
}
