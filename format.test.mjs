import test from "node:test";
import assert from "node:assert/strict";
import { formatJSON } from "./format.mjs";

test("reflow preserves large integers, key order, escapes and duplicate keys", () => {
  const sample = String.raw`{"n":9007199254740993,"2":[],"n":-0.2e+4,"s":"a, b\" c","items":[{},null]}`;
  const pretty = formatJSON(sample, false);
  assert.equal(formatJSON(pretty, true), sample);
  assert.deepEqual(JSON.parse(pretty), JSON.parse(sample));
});
