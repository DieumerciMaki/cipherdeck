const utf = new TextEncoder();
export const bytes = (text) => utf.encode(text);
export const hex = (data) =>
  Array.from(data, (n) => n.toString(16).padStart(2, "0")).join("");
function read(data) {
  return new TextDecoder("utf-8", { fatal: true, ignoreBOM: true }).decode(
    data,
  );
}
export function base64(text, decode = false, url = false) {
  if (decode) {
    const value = url ? text.replaceAll("-", "+").replaceAll("_", "/") : text;
    return read(Uint8Array.from(atob(value), (c) => c.charCodeAt(0)));
  }
  let binary = "";
  const data = bytes(text);
  for (let i = 0; i < data.length; i += 8192)
    binary += String.fromCharCode(...data.subarray(i, i + 8192));
  const result = btoa(binary);
  return url
    ? result.replaceAll("+", "-").replaceAll("/", "_").replace(/=+$/, "")
    : result;
}
export function fromHex(text) {
  const value = text.replace(/\s/g, "");
  if (!/^(?:[\da-f]{2})*$/i.test(value))
    throw Error("Enter complete hexadecimal byte pairs.");
  return read(
    Uint8Array.from(value.match(/../g) || [], (pair) => parseInt(pair, 16)),
  );
}
