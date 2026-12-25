import { test } from "node:test";
import assert from "node:assert/strict";
import { daysMissing, missingLabel } from "./time.js";

const now = new Date("2026-12-25T10:00:00");

test("daysMissing counts whole days", () => {
  assert.equal(daysMissing("2026-12-20", now), 5);
  assert.equal(daysMissing("2026-12-25", now), 0);
});

test("daysMissing returns null for empty, invalid or future dates", () => {
  assert.equal(daysMissing("", now), null);
  assert.equal(daysMissing(null, now), null);
  assert.equal(daysMissing("garbage", now), null);
  assert.equal(daysMissing("2027-01-02", now), null);
});

test("missingLabel wording", () => {
  assert.equal(missingLabel("2026-12-25", now), "Missing since today");
  assert.equal(missingLabel("2026-12-24", now), "Missing for 1 day");
  assert.equal(missingLabel("2026-12-20", now), "Missing for 5 days");
  assert.equal(missingLabel("2026-10-11", now), "Missing for 2 months");
  assert.equal(missingLabel("", now), "Date not given");
});
