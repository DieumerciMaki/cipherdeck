import test from "node:test";
import assert from "node:assert/strict";
import { reference } from "./reference.mjs";

test("reference names are unique and include core security headers", () => {
  const names = new Set(reference.map((row) => row[0]));
  assert.equal(names.size, reference.length);
  for (const name of [
    "Content-Security-Policy",
    "Strict-Transport-Security",
    "Authorization",
    "SubtleCrypto.digest",
  ])
    assert.ok(names.has(name), name);
});
test("every feature has an MDN URL and known desktop or mobile support labels", () => {
  for (const [name, url, ...versions] of reference) {
    assert.equal(new URL(url).origin, "https://developer.mozilla.org");
    assert.ok([3, 6].includes(versions.length), name);
    assert.ok(
      versions.every((s) => typeof s === "string" && s.length > 0),
      name,
    );
  }
});
