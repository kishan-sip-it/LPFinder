import { test } from "node:test";
import assert from "node:assert/strict";
import { safeNext } from "./redirect.js";

test("safeNext keeps in-app paths", () => {
  assert.equal(safeNext("/dashboard/persons/new"), "/dashboard/persons/new");
  assert.equal(safeNext("/browse?status=missing"), "/browse?status=missing");
});

test("safeNext blocks external and protocol-relative targets", () => {
  assert.equal(safeNext("https://evil.example/login"), "/dashboard");
  assert.equal(safeNext("//evil.example"), "/dashboard");
  assert.equal(safeNext("/\\evil.example"), "/dashboard");
  assert.equal(safeNext("javascript:alert(1)"), "/dashboard");
  assert.equal(safeNext(null), "/dashboard");
});

import { loginHref } from "./redirect.js";

test("login link carries the page the user wanted", () => {
  assert.equal(loginHref("/dashboard/persons/5", "?print=1"), "/login?next=%2Fdashboard%2Fpersons%2F5%3Fprint%3D1");
  assert.equal(loginHref("/dashboard", ""), "/login?next=%2Fdashboard");
  assert.equal(safeNext(decodeURIComponent(loginHref("/my-reports", "").split("next=")[1])), "/my-reports");
});
