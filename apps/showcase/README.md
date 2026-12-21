# @silsilalabs/showcase

Storybook for `@silsilalabs/ui`, plus the Playwright suites that run against the built
Storybook. Not published.

```sh
npm run build && npm run build:showcase   # from the repo root
npm run test:a11y                         # axe sweep
npm run test:visual                       # screenshot regression
npm run test:visual:update                # re-record local screenshots
```

## The matrix

Both suites walk every story in `storybook-static/index.json`, so a new story is covered
as soon as it exists. For each story they test every combination of:

- brand: `sifr`, `zewar`, `khabar`, `sabr`, `neutral`
- theme: `light`, `dark`, `black`
- locale: English (LTR) and Arabic (RTL)

There is one Playwright test per story and brand; the six theme x locale combinations
are steps inside it, switched in place through the Storybook toolbar channel instead of
reloading the page. The shared helpers are in `tests/support/storybook.ts`.

### Accessibility (`tests/a11y.spec.ts`)

Runs axe at phone (390x844) and desktop (1440x900) size and fails on any violation,
whatever its impact. Component stories are fragments on a bare canvas, so the page-only
rules `region`, `landmark-one-main` and `page-has-heading-one` are turned off for them;
example screens (`screens-*`) keep every rule. When a test fails, the full list of
findings is attached to it as `axe-findings.json` in the HTML report.

### Screenshots (`tests/visual.spec.ts`)

Full-page screenshots of every story at phone (390x844) and desktop (1440x900) size,
since many components change layout on phones. The clock is fixed and motion reduced so runs are repeatable. A
screenshot fails when more than 25 pixels differ. The messages catalogue is skipped
(text only, very tall); axe still covers it.

## Baselines live in CI

There are about 1,800 screenshots (about 120 MB), and fonts render differently on every
OS, so baselines are not committed:

1. Every push to `main` records fresh screenshots and uploads them as the
   `visual-baseline` artifact (kept 90 days).
2. A pull request downloads the newest `visual-baseline` from `main` and compares against
   it. Stories with no baseline yet are recorded and pass.
3. Differences fail the `visual` job. Download the `visual-report` artifact to see the
   expected, actual and diff images.
4. If the change is intended, add the `visual-change` label to the pull request. The job
   then reports differences without failing, and the next `main` run records them as the
   new baseline.

Local screenshots go to `tests/__snapshots__/` (git-ignored) and are only useful for
comparing against your own earlier run.
