# Working on the shared design system

- Use `DESIGN.md` for approved decisions and `packages/tokens/tokens.json` for numeric/color values. App repositories are authoritative for app behavior and deployment.
- Read [the screen reference library](docs/references/README.md) before proposing changes to an existing app screen. Check the surface and status label; [exploration](docs/references/exploration.md) is never a shipped requirement.
- Work in semantic roles and use existing logos in `logos/`. Do not invent shades, change wordmarks, or replace app-specific navigation to make screens uniform.
- Change `packages/tokens/tokens.json` first, regenerate using `npm run generate`, and run `npm run check` (or `npm test`). Never manually edit generated files under `packages/tokens/dist/`, `packages/ui/dist/`, or mirrored SVGs under `packages/ui/logos/`.
- Keep library CSS in cascade layers (`@layer sl.reset, sl.tokens, sl.components;`) and prefix library classes with `sl-`. Never hard-code hex colours, durations, or user-facing strings inside components.
- Separate proposals from approved rules. Coordinate breaking token changes with all app repositories.
- No APK, app, domain, registry, or website release happens as part of changing these source files.
- Commits and PRs carry only the repository owner's name. No AI-assistant attribution anywhere. No personal data in code, tests, fixtures, screenshots, or docs.
