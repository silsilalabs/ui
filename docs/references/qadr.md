# Qadr Budget Tracker

[Product source](https://github.com/silsilalabs/sifr-budget-tracker) · [Public website](https://qadr.silsilalabs.com) · [Android v1.1.0 reference release](https://github.com/silsilalabs/sifr-budget-tracker/releases/tag/v1.1.0)

## Shipped implementation references

### Android Home

![Qadr Android-shell demo Home with an AED summary, review shortcuts and five bottom tabs](screens/qadr-android-home.webp)

Shipped-source Android-shell demo from the v1.1.0 rollout, with synthetic transactions. This is a browser capture of the native-shell route, not a physical-phone capture or proof of on-device permissions.

- Primary tabs, in order: **Home / Activity / Accounts / Insights / More**. Keep Accounts directly reachable, and do not rename Insights to Progress.
- Home starts with an AED spending/balance summary and period context. Review shortcuts explain why an estimate or bank message needs attention; recent activity links to the full history.
- Activity is for individual ledger entries, filters and editing; Accounts is for balances and account actions; Insights is for analysis rather than creating a parallel Activity list. Keep the mobile task path reachable without relying on a desktop sidebar.
- For account actions, the shipped responsive audit uses a phone sheet and a desktop anchored menu. Danish also asked for actions to appear from the selected account. Treat anchor placement as a design decision to confirm before changing it, not as proof that both surfaces already use anchoring. Whichever presentation is used, name the account, keep actions in view and confirm deletion separately.

### Public site and workspace

![Qadr public landing with a clear login button and sample budget overview](screens/qadr-web-public.webp)

[Public landing on a narrow viewport](screens/qadr-web-public-phone.webp). This older rollout capture is representative of layout; product naming and copy are governed by the current brand guide and product source.

![Qadr desktop workspace demo showing navigation, sample-workspace banner and estimated-amount notice](screens/qadr-web-workspace.webp)

Desktop screenshots are from the shipped landing/workspace implementation with a synthetic demo, not a real signed-in ledger.

- Public site explains the UAE budgeting app and offers Android download, login and an explicitly labeled demo. Keep login as a direct path and don't put private workspace details on the public site.
- Workspace gives desktop users direct access to Home, Activity, Accounts, Insights, Inbox and planning navigation. On narrow web layouts, keep the same destinations reachable through the compact navigation and More where appropriate.
- Differentiate demo from the authenticated workspace. Do not promise data sync or persistence for demo changes; refer to the product implementation for exact authentication and backend behavior.
- Keep estimated foreign amounts distinct from confirmed amounts. Show the currency visibly and prefer tabular numerals.

## Bank links and historical SMS review (Android direct build)

Shipped behavior from the [v1.1.0 release](https://github.com/silsilalabs/sifr-budget-tracker/releases/tag/v1.1.0); use product source to confirm further changes.

1. **Bank Links:** expose Add, Backfill, Edit and Pause/Resume in the same management area; require confirmation for removal.
2. **Backfill:** keep skipped OTPs, balance notices, duplicates and other grouped results collapsed until opened. Use masked previews, not raw OTP bodies.
3. **Unskip:** support individual selection and a tri-state bulk control. Unskip means “re-evaluate in review,” not “post this to the ledger.”
4. **Teach or import:** explicitly select items for review/import; offer Teach for unresolved transaction formats. Never create zero-amount transactions to fill gaps, and don't import authorization OTPs or confirmed duplicates. Preserve the existing on-device boundaries around templates and SMS.
5. **Feedback:** communicate why an item remains excluded and keep its review state understandable after refresh. Permission prompts and capture features must be represented by the surface that actually supports them, not copied to the public site or normal web app.
