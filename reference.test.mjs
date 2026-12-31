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
test("every feature has an MDN URL and three desktop support labels", () => {
  for (const [name, url, ...versions] of reference) {
    assert.equal(new URL(url).origin, "https://developer.mozilla.org");
    assert.equal(versions.length, 3, name);
    assert.ok(
      versions.every((s) => typeof s === "string" && s.length > 0),
      name,
    );
  }
});
