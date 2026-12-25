// "Date last seen" must be a real calendar date, not in the future and not absurdly old.
export function checkLastSeenDate(value, now = new Date()) {
  if (value === undefined || value === null || value === "") return { ok: true, value: null };
  const error = "Enter the date last seen as a real date, today or earlier.";
  if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return { ok: false, error };
  const [y, m, d] = value.split("-").map(Number);
  const date = new Date(Date.UTC(y, m - 1, d));
  if (date.getUTCFullYear() !== y || date.getUTCMonth() !== m - 1 || date.getUTCDate() !== d) return { ok: false, error };
  if (y < 1900) return { ok: false, error };
  // Allow "today" in any timezone: compare against tomorrow (UTC).
  const tomorrow = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate() + 1);
  if (date.getTime() > tomorrow) return { ok: false, error };
  return { ok: true, value };
}
