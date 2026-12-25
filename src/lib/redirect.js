// Only follow ?next= when it points inside this app; anything else goes to the dashboard.
export function safeNext(next, fallback = "/dashboard") {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}
