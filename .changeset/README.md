# Changesets

Run `npm run changeset` to record a version bump and changelog entry for `@silsilalabs/tokens`, `@silsilalabs/messages`, and `@silsilalabs/ui` (they always share one version).

How a release happens (`.github/workflows/release.yml`):

1. A PR with a changeset file merges to `main`.
2. The workflow opens or updates the **Version Packages** PR (`changeset-release/main`), which bumps the versions and writes each `CHANGELOG.md`.
3. Merging that PR runs the workflow again. `scripts/publish-packages.mjs` publishes every version that is not on npm yet, with npm provenance through OIDC Trusted Publishing, points the npm `latest` dist-tag at it (plus the prerelease tag such as `beta`), and pushes the git tags.

The workflow always starts from the versions in `package.json` on `main`. If a version was published by hand, the workflow skips publishing it and only moves `latest` forward to it; it never moves `latest` backwards. Moving a tag without publishing needs **Allow npm dist-tag** turned on for each package's trusted publisher on npmjs.com; without it the workflow warns and carries on.

Check what a release would do without publishing: `npm run release:dry-run`.

Prerelease versions (such as `1.0.0-beta.x`):

- Enter beta mode: `npx changeset pre enter beta`
- Exit beta mode for stable `1.0.0`: `npx changeset pre exit`

Changesets on its own refuses custom dist-tags in prerelease mode, which is why publishing goes through the script instead of `changeset publish`.
