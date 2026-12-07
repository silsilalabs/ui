# Silsila Labs UI

The implementation source of truth for the shared Qadr and Sabr design system. Read [DESIGN.md](DESIGN.md) for product decisions and [tokens.json](tokens.json) for exact values. [Qadr](https://github.com/silsilalabs/qadr-budget-tracker) and [Sabr](https://github.com/silsilalabs/sabr-health-tracker) remain the sources for app-specific behavior.

### Design references

- [Screen reference library](docs/references/README.md): Android and web captures and interaction specs for Qadr and Sabr, with exploratory material separated.
- [Qadr and Sabr logo variants](logos/APP-MARKS.md): one-ink marks and horizontal light/dark wordmarks.
- [Silsila Labs studio logo](logos/SILSILA.md): approved Linked S mark, wordmark, and light/dark variants. Separate from both product identities.

### Web

This is a dependency-free npm-format package. Pin a reviewed release or commit (no registry publication is assumed):

```sh
npm install 'github:silsilalabs/ui#<approved-tag-or-commit>'
```

Import `@silsilalabs/ui/tokens.css` once from the app entry point. Set the brand and theme on the same element:

```html
<html lang="en" data-brand="qadr" data-theme="light">
```

Pair `--sl-primary` with `--sl-on-primary` and `--sl-secondary` with `--sl-on-secondary`. With no brand selected, the package gives you a neutral monochrome default. Choose the named themes explicitly; apps control their own persisted/system theme preference.

### Native and design tools

Consume [tokens.json](tokens.json) at a pinned revision. Use `shared` plus `modes[theme]` and the selected brand's palette. Merge brand light before dark because dark may intentionally omit non-changing values, such as `icon-bg`. Native apps should map CSS px typography and spacing numbers to their platform units, respect font scaling, and use the separate Android `48dp` touch target. No JavaScript runtime is needed on native.

[logos/qadr.svg](logos/qadr.svg) and [logos/sabr.svg](logos/sabr.svg) are the approved marks. Platforms still own asset density, adaptive-icon masks, and launcher export sizing. Future cobalt and terracotta are reserved, not shipped product identities.

### Change a token

Edit `tokens.json`, run `npm run generate` and `npm test`, review both themes and affected screens, then update consumers deliberately. Approve shared design decisions here first; mockups should reference this revision. See [AGENTS.md](AGENTS.md) for automated contributions.
