# Screen references and interaction specs

Use this directory with [DESIGN.md](../../DESIGN.md) and [tokens.json](../../tokens.json). It records representative screens and stable interactions, not a pixel-for-pixel requirement for every surface. Product source controls current behavior; approved brand rules control shared design choices.

| Product | Shipped surfaces covered here | Reference and rules |
| --- | --- | --- |
| Qadr | Android direct APK, public website, signed-in web workspace | [Qadr screens and interactions](qadr.md) |
| Sabr | Android phone app, public website | [Sabr screens and interactions](sabr.md) |

[Shared interaction checklist](interaction-checklist.md) · [Explorations and superseded ideas](exploration.md)

## How to use this collection

1. Pick the matching product and surface. The captions distinguish APK captures, shipped-source demos, and public pages.
2. Use the shared token roles, app-specific behavior in the product repository, and these interaction rules together. If any conflict appears, inspect the current product source and identify the conflict rather than guessing.
3. When updating a screenshot, use a synthetic fixture, note the product version or source revision, and preserve the relevant states. Never include real bank messages, balances, health logs, account details, or access tokens.
4. Add pending proposals only under [exploration](exploration.md). An image in a design tool is not proof a feature shipped.

Snapshots are static build references, not statements that the current hosted site or latest release is identical. UI screenshots are kept out of the installed npm package.
