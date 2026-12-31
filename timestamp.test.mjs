import test from "node:test";
import assert from "node:assert/strict";
import { transform } from "./tools.mjs";

test("timestamps require explicit timezone and decimal seconds", async () => {
  await assert.rejects(transform(6, "2026-07-01T12:00:00", 1), /explicit UTC offset/);
  await assert.rejects(transform(6, "0xff", 0), /decimal number/);
  assert.equal(await transform(6, "1970-01-01T01:30:02+01:30", 1), "2");
  assert.equal(await transform(6, "-0.5", 0), "1969-12-31T23:59:59.500Z");
});
