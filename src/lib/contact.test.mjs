import { test } from "node:test";
import assert from "node:assert/strict";
import { telHref, whatsappHref } from "./contact.js";

test("telHref keeps + and digits only", () => {
  assert.equal(telHref("+91 98100 12345"), "tel:+919810012345");
  assert.equal(telHref("+1 (512) 555-0198"), "tel:+15125550198");
});

test("telHref rejects too-short or empty numbers", () => {
  assert.equal(telHref("12"), null);
  assert.equal(telHref(""), null);
  assert.equal(telHref(null), null);
});

test("whatsappHref builds wa.me link with encoded text", () => {
  assert.equal(whatsappHref("+1 (512) 555-0198", "Hi"), "https://wa.me/15125550198?text=Hi");
  assert.equal(whatsappHref("+91 98100 12345", "Seen? a&b"), "https://wa.me/919810012345?text=Seen%3F%20a%26b");
  assert.equal(whatsappHref("", "Hi"), null);
});
