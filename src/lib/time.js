// How long someone has been missing, from a "YYYY-MM-DD" last-seen date.

const DAY = 24 * 60 * 60 * 1000;

export function daysMissing(dateStr, now = new Date()) {
  if (!dateStr || typeof dateStr !== "string") return null;
  const m = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return null;
  const seen = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  if (Number.isNaN(seen.getTime())) return null;
  const today = new Date(now.getFullYear(), now.getMonth(), now.getDate());
  const days = Math.round((today - seen) / DAY);
  return days < 0 ? null : days;
}

export function missingLabel(dateStr, now = new Date()) {
  const d = daysMissing(dateStr, now);
  if (d === null) return "Date not given";
  if (d === 0) return "Missing since today";
  if (d === 1) return "Missing for 1 day";
  if (d < 60) return `Missing for ${d} days`;
  return `Missing for ${Math.floor(d / 30)} months`;
}

export function formatDate(dateStr) {
  const m = typeof dateStr === "string" && dateStr.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (!m) return dateStr || "";
  const d = new Date(Number(m[1]), Number(m[2]) - 1, Number(m[3]));
  return d.toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
}
