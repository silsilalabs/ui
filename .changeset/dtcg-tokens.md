---
'@silsilalabs/tokens': minor
---

Publish the tokens in the W3C Design Tokens (DTCG) format under `@silsilalabs/tokens/dtcg/`, generated from the same `tokens.json`: a core set, one set per theme and per brand, and `$themes.json` with `$metadata.json` so Penpot and Style Dictionary can load any brand and theme. Tests build each theme with Style Dictionary and compare it with `tokens.css`.
