# Cipherdeck

A local-first toolkit for developers who work with web security. The interface is built with vanilla JavaScript, HTML and CSS. All fonts, icons and reference records ship with the site.

## Run locally

From this directory, start a static server with Python 3.

```sh
python -m http.server 8432 --bind 127.0.0.1
```

Open [the workspace](http://127.0.0.1:8432/) in a modern browser. Use localhost or HTTPS for Web Crypto and the clipboard. Press Ctrl+K or ⌘K to search tools. Esc closes search. Use the swap button to feed output back into the reverse operation.

## Tools

- Base64 and URL-safe Base64 for UTF-8 text
- URL component encoding and decoding
- Hexadecimal byte conversion
- SHA-256, SHA-384 and SHA-512 digests
- JSON formatting and minification with numeric tokens preserved
- Random UUID v4 batches of up to 100
- Unix seconds and ISO date conversion

The browser reference includes 480 automatically imported [MDN compatibility entries](REFERENCE.md), each tracked in its own commit. The reference is a snapshot. Follow the linked documentation for current browser details.

## Privacy and limitations

Input stays in memory while the page is open. Reload to discard drafts. Clipboard and downloaded output can persist outside the page. Documentation and source links open external sites. Encoding is reversible and offers no confidentiality. Binary files are outside the scope of the text decoders.

## Tests

Run `node --test` with Node.js 22 or later. No dependency installation is needed.

## Credits

Inter and IBM Plex Mono are distributed under the SIL Open Font License. Icons come from Lucide. See the license files in [assets](assets/).
