const SAFE_NAMES = new Set([
  "Error", "TypeError", "RangeError", "SyntaxError", "ReferenceError",
  "ValidationError", "CastError", "MongoServerError", "MongoNetworkError",
  "MongooseServerSelectionError", "MulterError", "AbortError",
  "MistralAnalysisError", "DocumentProcessingError", "DocumentAnalyzerError",
  "ChatHistoryError", "ConsultationError", "RagChatError",
]);

const SAFE_CODES = new Set([
  "ECONNREFUSED", "ECONNRESET", "ETIMEDOUT", "ENOTFOUND", "EAI_AGAIN",
  "EACCES", "ENOENT", "AUTH_ERROR", "RATE_LIMITED", "INVALID_REQUEST",
  "SERVER_ERROR", "API_OVERLOADED", "PROCESSING_TIMEOUT", "UNKNOWN_ERROR",
]);

export function safeErrorDetails(error) {
  const details = {};
  if (SAFE_NAMES.has(error?.name)) details.name = error.name;
  if (SAFE_CODES.has(error?.code)) details.code = error.code;
  const status = error?.status ?? error?.statusCode ?? error?.response?.status;
  if (Number.isInteger(status) && status >= 100 && status <= 599) {
    details.status = status;
  }
  return details;
}

// Call with a constant operation description, never request or user content.
export function logError(operation, error) {
  console.error(operation, safeErrorDetails(error));
}

export function logWarning(operation, error) {
  console.warn(operation, safeErrorDetails(error));
}
