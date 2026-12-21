# Contributing

This repository holds the Silsila Labs design system: tokens, messages, the React component library and the showcase. Read [AGENTS.md](AGENTS.md) for the rules every change follows and [DESIGN.md](DESIGN.md) for decisions already made.

## Making a change

1. Branch from `main`.
2. Make the change, with tests and a showcase story for anything people can see. [`packages/ui/README.md`](packages/ui/README.md#how-to-add-a-component) lists what a new component needs.
3. Run `npm run check`, and `npm run build && npm run size` if the bundle could grow.
4. Add a changeset with `npx changeset`: `patch` for fixes, `minor` for new components or props, `major` only for a breaking change (see below). Write it for the people who use the library: what changed and what they need to do.
5. Open a pull request. CI runs the unit tests, the accessibility matrix and the screenshot comparison. Add the `visual-change` label when screenshots are meant to change, and say why in the description.

Merging to `main` updates the "version packages" pull request. Merging that one publishes to npm with provenance and moves the `latest` tag.

## Writing components

- Build on React Aria Components so keyboard, focus and screen reader behaviour come for free.
- Read colours, spacing, durations and sizes from `--sl-*` tokens. Never hard-code a hex value, a duration or a user-facing string; strings live in `@silsilalabs/messages` in English and Arabic, with plural forms where a count is involved.
- Forward refs, `className` and native props. Use logical CSS properties so Arabic (right to left) works without extra rules.
- Touch targets are at least 44px, and focus shows `--sl-focus-ring`.
- Values cross the API in plain forms: ISO dates (`YYYY-MM-DD`), 24-hour times (`HH:mm`), international phone numbers (`+971…`), hex colours.
- Each component gets a subpath export and a size budget, so apps only ship what they use.

## Usage guidance

Every component's showcase page opens with when to use it, and the stories show its states. When you add or change a component, update that description too: say when to use it and when to reach for something else, and give one tip on wording.

## Deprecation policy

The library is in beta (`1.0.0-beta.x`). Even so, the public API stays backwards compatible between betas:

- **Never remove or rename in a minor or patch release.** Add the new name, keep the old one working, and mark it `@deprecated` in its JSDoc with what to use instead. Deprecated tokens are listed under `deprecated` in `tokens.json`, and the generated CSS carries a comment beside each.
- **Say it in the changeset.** A deprecation is a `minor` change whose changeset names the replacement.
- **Keep deprecated APIs for at least one minor release after 1.0.0**, then remove them only in a major release.
- **Ship a codemod with every breaking change** that can be automated, in `scripts/codemods/<version>-<change>.mjs`, and link it from the changeset and the changelog. No breaking change has shipped yet, so there are no codemods so far.
- **Visual changes are not breaking** as long as props, exports and tokens keep working, but they get the `visual-change` label and a line in the changeset.
