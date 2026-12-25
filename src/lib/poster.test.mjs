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

import { posterDescription } from "./poster.js";

test("short descriptions print whole", () => {
  assert.equal(posterDescription("Went to the shop."), "Went to the shop.");
  assert.equal(posterDescription(""), "");
});

test("long descriptions are cut at a word so the poster stays on one page", () => {
  const long = "word ".repeat(300).trim();
  const out = posterDescription(long, 500);
  assert.ok(out.length <= 501, String(out.length));
  assert.ok(out.endsWith("…"));
  assert.ok(!out.slice(0, -1).endsWith(" "));
});
