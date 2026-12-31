// Validate with the native parser, then reflow tokens to preserve numeric
// precision, escape sequences, key order and duplicate keys.
export function formatJSON(text, compact) {
  JSON.parse(text);
  const tokens = text.match(/"(?:[^"\\]|\\.)*"|[^\s"\[\]{},:]+|[\[\]{},:]/gu);
  if (compact) return tokens.join("");
  let depth = 0;
  const newline = () => "\n" + "  ".repeat(depth);
  return tokens
    .map((token, i) => {
      if (token === "{" || token === "[") {
        if (tokens[i + 1] === "}" || tokens[i + 1] === "]") return token;
        if (++depth > 256) throw RangeError("JSON too deeply nested");
        return token + newline();
      }
      if (token === "}" || token === "]") {
        if (tokens[i - 1] === "{" || tokens[i - 1] === "[") return token;
        depth--;
        return newline() + token;
      }
      if (token === ",") return "," + newline();
      return token === ":" ? ": " : token;
    })
    .join("");
}
