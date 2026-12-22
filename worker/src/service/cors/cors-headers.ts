export function buildCorsHeaders(
  origin: string | null,
  allowedOrigins: Set<string>,
): Record<string, string> {
  const headers: Record<string, string> = {
    "Access-Control-Allow-Methods": "GET, POST, DELETE, OPTIONS",
    "Access-Control-Allow-Headers":
      "Content-Type, X-Class-Pin, X-Student-Token, X-Student-Id, X-Admin-Token",
    "Access-Control-Max-Age": "86400",
    Vary: "Origin",
  };
  if (origin !== null && allowedOrigins.has(origin)) {
    headers["Access-Control-Allow-Origin"] = origin;
  }
  return headers;
}
