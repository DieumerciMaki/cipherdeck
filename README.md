# Cipherdeck

Cipherdeck provides browser-based developer utilities for Base64, URL components, hex, SHA digests, JSON, UUIDs and Unix timestamps. Input stays in browser memory. The browser reference shows desktop and mobile support statements from MDN.

## Development

Use Node.js 24. Run `npm ci`, then `npm run dev`. Open http://localhost:3000. Run `npm test` for the transformation and reference checks.

GitHub Pages builds the app with Next.js static export. To make a production build locally, run `npm run build`. The exported files are in `out/`. Set `SITE_BASE_PATH=/cipherdeck` when hosting the export under that path.

Clipboard actions and some Web Crypto tools need HTTPS or localhost. Ctrl+K or ⌘K opens tool search. Tool links include a hash so you can share the selected tool without sharing your input.

See [reference data provenance](REFERENCE.md) and the font and icon licenses in [assets](assets/).
