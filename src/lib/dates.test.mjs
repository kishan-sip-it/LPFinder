import test from "node:test";
import assert from "node:assert/strict";
import { checkLastSeenDate } from "./dates.js";

const now = new Date("2026-12-25T10:00:00Z");

test("empty date is allowed and stored as null", () => {
  assert.deepEqual(checkLastSeenDate("", now), { ok: true, value: null });
  assert.deepEqual(checkLastSeenDate(undefined, now), { ok: true, value: null });
});

test("a real past date is kept", () => {
  assert.deepEqual(checkLastSeenDate("2026-01-14", now), { ok: true, value: "2026-01-14" });
  assert.deepEqual(checkLastSeenDate("2026-12-25", now), { ok: true, value: "2026-12-25" });
});

test("free text, impossible and future dates are refused", () => {
  for (const bad of ["last tuesday", "2026-13-01", "2026-02-30", "2027-01-01", "1899-12-31", 42]) {
    const r = checkLastSeenDate(bad, now);
    assert.equal(r.ok, false, String(bad));
    assert.match(r.error, /date/i);
  }
});
