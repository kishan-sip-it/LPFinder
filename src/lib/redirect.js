// Only follow ?next= when it points inside this app; anything else goes to the dashboard.
export function safeNext(next, fallback = "/dashboard") {
  if (typeof next !== "string") return fallback;
  if (!next.startsWith("/") || next.startsWith("//") || next.startsWith("/\\")) return fallback;
  return next;
}

// Sign-in link that brings the user back to the page they asked for.
export function loginHref(pathname, search = "") {
  return `/login?next=${encodeURIComponent(`${pathname}${search || ""}`)}`;
}
