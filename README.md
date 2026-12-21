# Silsila Labs UI

Shared design system monorepo for Silsila Labs apps (Sifr/Qadr, Zewar, Khabar, Sabr). Read [DESIGN.md](DESIGN.md) for approved product decisions and [`packages/tokens/tokens.json`](packages/tokens/tokens.json) for exact token values.

## Workspace layout

| Path | Package | Role |
| --- | --- | --- |
| `packages/tokens` | `@silsilalabs/tokens` | Source of truth (`tokens.json`) and generator emitting `tokens.css`, `tokens.ts`, and `tokens.native.ts` |
| `packages/messages` | `@silsilalabs/messages` | Zero-dependency English and Arabic system message catalogue (`Intl.PluralRules`, `{app}` placeholders) |
| `packages/ui` | `@silsilalabs/ui` | React 19 component library on React Aria Components, cascade-layered CSS, and backward-compatible token/logo exports |
| `apps/showcase` | `@silsilalabs/showcase` | Private Storybook 11 showcase with Device View, Tokens/Messages/Motion/Extending docs, 7 example screens, and Playwright visual/a11y tests |
| `logos/`, `DESIGN.md`, `docs/` | — | Approved brand marks, design decisions, and screen references |

## Design references

- [Screen reference library](docs/references/README.md): Android and web captures and interaction specs for Qadr and Sabr, with exploratory material separated.
- [Qadr and Sabr logo variants](logos/APP-MARKS.md): one-ink marks and horizontal light/dark wordmarks.
- [Silsila Labs studio logo](logos/SILSILA.md): approved Linked S mark, wordmark, and light/dark variants. Separate from product identities.

## Development

```sh
npm install
npm run generate          # Regenerate CSS, TS, RN tokens and mirror @silsilalabs/ui assets
npm run build             # Build @silsilalabs/messages and @silsilalabs/ui
npm run check             # Verify generated outputs, builds, TypeScript, Prettier, and all unit/axe/contrast tests
npm run dev:showcase      # Start Storybook 11 locally on port 6006
npm run build:showcase    # Build static Storybook showcase
npm run test:a11y         # axe on every story x brand x light/dark/black x English/Arabic (needs build:showcase)
npm run test:visual       # Screenshot regression for the same matrix (needs build:showcase)
npm run size              # Gzip size of every subpath export vs packages/ui/size-budget.json (needs build)
```

## Documentation

- [`packages/tokens/README.md`](packages/tokens/README.md): install, web & React Native theming, app-specific tokens.
- [`packages/messages/README.md`](packages/messages/README.md): install, interpolation, Arabic plurals, app overrides & extensions.
- [`packages/ui/README.md`](packages/ui/README.md): install, theming, extending components (Theme, Wrap, Slots), and how to add a new component.
- [`apps/showcase/README.md`](apps/showcase/README.md): the accessibility and screenshot test matrix, and how CI baselines work.
- [CONTRIBUTING.md](CONTRIBUTING.md): how to make a change, write a component, and the deprecation policy.
- [AGENTS.md](AGENTS.md): contributor and agent guidelines.
