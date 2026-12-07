# Working on the shared design system

- Use `DESIGN.md` for approved decisions and `tokens.json` for numeric/color values. App repositories are authoritative for app behavior and deployment.
- Work in semantic roles and use existing logos. Do not invent shades, change wordmarks, or replace app-specific navigation to make screens uniform.
- Change `tokens.json` first, regenerate using `npm run generate`, and run `npm test`. Never manually edit the generated CSS.
- Separate proposals from approved rules. Coordinate breaking token changes with both app repositories.
- No APK, app, domain, registry, or website release happens as part of changing these source files.
