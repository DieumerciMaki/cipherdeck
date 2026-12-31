import { formatJSON } from "./format.mjs";
import { base64, bytes, hex, fromHex } from "./codec.mjs";
export const tools = [
  [
    "Base64",
    "binary",
    "Encode and decode text using Base64.",
    "Hello, developers!",
    "Encode",
    "Decode",
    "URL-safe",
  ],
  [
    "URL Encoder",
    "link",
    "Convert text to and from URL components.",
    "query=secure code&lang=en",
    "Encode",
    "Decode",
  ],
  [
    "Hex Converter",
    "braces",
    "Convert UTF-8 text to hexadecimal bytes and back.",
    "Cipherdeck",
    "Encode",
    "Decode",
  ],
  [
    "Hash Generator",
    "hash",
    "Calculate a SHA digest locally with Web Crypto.",
    "Verify this message",
    "SHA-256",
    "SHA-384",
    "SHA-512",
  ],
  [
    "JSON Formatter",
    "braces",
    "Validate, format and compress JSON.",
    '{"project":"Cipherdeck","local":true}',
    "Format",
    "Minify",
  ],
  [
    "UUID Generator",
    "fingerprint",
    "Generate random version 4 identifiers. Enter a count from 1 to 100.",
    "3",
    "Generate",
  ],
  [
    "Timestamp",
    "clock-3",
    "Convert Unix seconds to UTC, or an ISO date with a timezone to Unix seconds.",
    "1735689600",
    "To UTC",
    "To Unix",
  ],
];
export async function transform(i, text, mode, safe) {
  if (!text) return "";
  switch (i) {
    case 0:
      return base64(text, mode, safe);
    case 1:
      return mode ? decodeURIComponent(text) : encodeURIComponent(text);
    case 2:
      return mode ? fromHex(text) : hex(bytes(text));
    case 3:
      return hex(
        new Uint8Array(
          await crypto.subtle.digest(tools[i][4 + mode], bytes(text)),
        ),
      );
    case 4:
      return formatJSON(text, mode);
    case 5:
      if (!/^([1-9]\d?|100)$/.test(text))
        throw Error("Choose a count from 1 to 100.");
      return Array.from({ length: +text }, () => crypto.randomUUID()).join(
        "\n",
      );
    case 6: {
      if (mode && !/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(?::\d{2}(?:\.\d{1,3})?)?(?:Z|[+-]\d{2}:\d{2})$/i.test(text)) {
        throw Error("Enter an ISO timestamp with Z or an explicit UTC offset.");
      }
      if (!mode && !/^[+-]?\d+(?:\.\d{1,3})?$/.test(text)) {
        throw Error("Enter Unix seconds as a decimal number.");
      }
      const date = mode ? Date.parse(text) : Number(text) * 1000;
      if (!Number.isFinite(date)) throw Error("Invalid timestamp");
      return mode
        ? String(Math.floor(date / 1000))
        : new Date(date).toISOString();
    }
  }
}
