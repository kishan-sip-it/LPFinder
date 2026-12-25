import { test } from "node:test";
import assert from "node:assert/strict";
import { posterContact } from "./poster.js";

const url = "https://x.app/browse/1";

test("poster asks people to call when there is a phone", () => {
  const c = posterContact({ fullName: "Sofia M", contactPhone: "+1 512 555 0198", contactEmail: "c@x.com" }, url);
  assert.equal(c.lead, "If you have seen Sofia, please call");
  assert.equal(c.big, "+1 512 555 0198");
  assert.equal(c.extra, "or email c@x.com");
});

test("poster falls back to email, then to the website", () => {
  const e = posterContact({ fullName: "Sofia M", contactEmail: "c@x.com" }, url);
  assert.equal(e.lead, "If you have seen Sofia, please email");
  assert.equal(e.big, "c@x.com");
  const n = posterContact({ fullName: "Sofia M" }, url);
  assert.equal(n.lead, "If you have seen Sofia, please tell the family at");
  assert.equal(n.big, url);
});
