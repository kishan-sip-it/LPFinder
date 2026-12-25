import test from "node:test";
import assert from "node:assert/strict";
import { cleanPerson } from "./person-fields.js";

const now = new Date("2026-12-25T10:00:00Z");
const JPEG = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/2w==";

test("a full new case is cleaned and trimmed", () => {
  const r = cleanPerson({ fullName: "  Asha Patel ", age: "9", lastSeenDate: "2026-12-01", photoUrl: JPEG, contactEmail: "a@b.in", gender: "" }, { now });
  assert.equal(r.ok, true);
  assert.equal(r.values.fullName, "Asha Patel");
  assert.equal(r.values.age, 9);
  assert.equal(r.values.gender, null);
  assert.equal(r.values.photoUrl, JPEG);
  assert.equal(r.values.description, null);
});

test("name is required on create, and on edit when sent", () => {
  assert.equal(cleanPerson({}, { now }).ok, false);
  assert.equal(cleanPerson({ fullName: "  " }, { now, partial: true }).ok, false);
  const r = cleanPerson({ age: 5 }, { now, partial: true });
  assert.deepEqual(r, { ok: true, values: { age: 5 } });
});

test("bad values are refused with a readable message", () => {
  const bad = [
    { age: -1 }, { age: 131 }, { age: "nine" },
    { lastSeenDate: "yesterday" },
    { contactEmail: "not-an-email" },
    { photoUrl: "https://tracker.example/p.gif" },
    { photoUrl: "javascript:alert(1)" },
    { photoUrl: "data:image/svg+xml;base64,PHN2Zz4=" },
    { fullName: "x".repeat(161) },
    { description: "x".repeat(3001) },
    { gender: 5 },
  ];
  for (const b of bad) {
    const r = cleanPerson({ fullName: "A", ...b }, { now });
    assert.equal(r.ok, false, JSON.stringify(b).slice(0, 60));
    assert.ok(r.error.length > 10);
  }
});

test("demo portraits and huge photos", () => {
  assert.equal(cleanPerson({ fullName: "A", photoUrl: "/demo/aarav-sharma.webp" }, { now }).ok, true);
  const huge = "data:image/jpeg;base64," + "A".repeat(3_000_000);
  assert.equal(cleanPerson({ fullName: "A", photoUrl: huge }, { now }).ok, false);
});
