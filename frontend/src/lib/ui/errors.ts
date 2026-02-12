const STATUS_MESSAGE_MAP: Record<number, string> = {
  400: "Request could not be processed. Please verify input and retry.",
  401: "Your session has expired. Please sign in again.",
  403: "You do not have permission to perform this action.",
  404: "Requested resource was not found.",
  409: "The request conflicts with current data. Refresh and try again.",
  422: "Validation failed. Please review the fields and retry.",
  429: "Too many requests. Please wait and try again.",
  500: "Server error. Please try again in a moment.",
  502: "Service is temporarily unavailable. Please try again.",
  503: "Service is temporarily unavailable. Please try again.",
  504: "The request timed out. Please try again."
};

function sanitizeTextMessage(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed) return null;
  if (trimmed.length > 180) return null;
  if (trimmed.startsWith("{") || trimmed.startsWith("[") || trimmed.startsWith("<")) return null;
  return trimmed;
}

function extractJsonErrorMessage(payload: unknown): string | null {
  if (!payload || typeof payload !== "object") return null;
  const data = payload as Record<string, unknown>;

  const detail = data.detail;
  if (typeof detail === "string") {
    return sanitizeTextMessage(detail);
  }

  if (Array.isArray(detail)) {
    const messages = detail
      .map((item) => (item && typeof item === "object" ? (item as Record<string, unknown>).msg : null))
      .filter((item): item is string => typeof item === "string")
      .map((item) => item.trim())
      .filter(Boolean);
    if (messages.length > 0) {
      const joined = messages.join("; ");
      return sanitizeTextMessage(joined);
    }
  }

  return (
    sanitizeTextMessage(data.message) ??
    sanitizeTextMessage(data.error) ??
    null
  );
}

export function toUserFacingApiError(status: number, responseText: string): string {
  let parsedMessage: string | null = null;
  const trimmed = responseText.trim();

  if (trimmed) {
    try {
      parsedMessage = extractJsonErrorMessage(JSON.parse(trimmed));
    } catch {
      parsedMessage = sanitizeTextMessage(trimmed);
    }
  }

  if (parsedMessage) {
    return parsedMessage;
  }

  return STATUS_MESSAGE_MAP[status] ?? "Request failed. Please try again.";
}
