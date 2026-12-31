import test from "node:test";
import assert from "node:assert/strict";
import { base64, bytes, hex, fromHex } from "./codec.mjs";

for (const text of [
  "",
  "Café 🌍",
  "\ufeffhello",
  "a".repeat(8193),
  "你好",
  "\0\r\n",
]) {
  test(
    "UTF-8 round trip for " +
      bytes(text).length +
      " bytes " +
      hex(bytes(text).slice(0, 3)),
    () => {
      assert.equal(fromHex(hex(bytes(text))), text);
      for (const safe of [true, false])
        assert.equal(base64(base64(text, false, safe), true, safe), text);
    },
  );
}
test("handles Base64 padding and URL alphabet", () => {
  assert.equal(base64("f"), "Zg==");
  assert.equal(base64("😀", false, true), "8J-YgA");
});
test("rejects incomplete bytes and malformed encodings", () => {
  for (const s of ["abc", "zz", "ff"]) assert.throws(() => fromHex(s));
  for (const s of ["!", "/w=="]) assert.throws(() => base64(s, true));
});
