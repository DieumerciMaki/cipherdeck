import test from "node:test";
import assert from "node:assert/strict";
import { transform as run } from "./tools.mjs";

test("URL components preserve query delimiters and accents", async () => {
  const value = "a=été & b=+";
  assert.equal(await run(1, await run(1, value, 0), 1), value);
  await assert.rejects(run(1, "%ZZ", 1));
});
test("digest lengths and SHA-256 sample", async () => {
  assert.equal(
    await run(3, "abc", 0),
    "ba7816bf8f01cfea414140de5dae2223b00361a396177a9cb410ff61f20015ad",
  );
  for (const i of [1, 2])
    assert.equal((await run(3, "abc", i)).length, i === 1 ? 96 : 128);
});
test("format and minify preserve JSON nesting", async () => {
  const json = '{"input":[1,false,null,"a b"]}';
  assert.equal(await run(4, await run(4, json, 0), 1), json);
  await assert.rejects(run(4, "{", 0));
});
test("UUID batches use v4 and enforce the count limit", async () => {
  const ids = (await run(5, "10", 0)).split("\n");
  assert.equal(ids.length, 10);
  for (const id of ids)
    assert.match(id, /^[a-f0-9]{8}-.{4}-4...-[89ab]...-.{12}$/);
  await assert.rejects(run(5, "101", 0));
});
test("UTC epoch and signed Unix seconds", async () => {
  assert.equal(await run(6, "0", 0), "1970-01-01T00:00:00.000Z");
  assert.equal(await run(6, "1969-12-31T23:59:59Z", 1), "-1");
});
