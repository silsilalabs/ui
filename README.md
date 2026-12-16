# Silsila Labs UI

Shared design system monorepo for Silsila Labs apps (Sifr/Qadr, Zewar, Khabar, Sabr). Read [DESIGN.md](DESIGN.md) for approved product decisions and [`packages/tokens/tokens.json`](packages/tokens/tokens.json) for exact token values.

## Workspace layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/tokens` | `@silsilalabs/tokens` | Source of truth (`tokens.json`) and generator emitting `tokens.css`, `tokens.ts`, and `tokens.native.ts` |
| `packages/messages` | `@silsilalabs/messages` | Shared English and Arabic system message catalogue (Phase 2) |
| `packages/ui` | `@silsilalabs/ui` | React component library, layered CSS, and backward-compatible token/logo exports |
| `apps/showcase` | `@silsilalabs/showcase` | Private Storybook showcase (Phase 2+) |
| `logos/`, `DESIGN.md`, `docs/` | — | Approved brand marks, design decisions, and screen references |

## Design references

- [Screen reference library](docs/references/README.md): Android and web captures and interaction specs for Qadr and Sabr, with exploratory material separated.
- [Qadr and Sabr logo variants](logos/APP-MARKS.md): one-ink marks and horizontal light/dark wordmarks.
- [Silsila Labs studio logo](logos/SILSILA.md): approved Linked S mark, wordmark, and light/dark variants. Separate from product identities.

## Development

```sh
npm install
npm run generate   # Regenerate CSS, TS, RN tokens and mirror @silsilalabs/ui assets
npm run check      # Verify generated outputs, TypeScript, Prettier, and all tests
```

See [`packages/tokens/README.md`](packages/tokens/README.md) for web theming, React Native usage, and app-specific token conventions. See [AGENTS.md](AGENTS.md) for contribution rules.
