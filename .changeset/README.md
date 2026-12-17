# Changesets

Run `npm run changeset` to record a version bump and changelog entry for `@silsilalabs/tokens`, `@silsilalabs/messages`, and `@silsilalabs/ui`.

When a PR merges to `main`, `.github/workflows/release.yml` opens or updates a **Version Packages** PR. Merging that PR publishes the updated packages to npm.

Prerelease tags (such as `1.0.0-beta.x`):
- Enter beta mode: `npx changeset pre enter beta`
- Exit beta mode for stable `1.0.0`: `npx changeset pre exit`
