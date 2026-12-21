import { expect, test } from '@playwright/test';
import {
  BRANDS,
  STORIES,
  THEME_LOCALE_PAIRS,
  applyGlobals,
  directionFor,
  openStory,
} from './support/storybook.js';

/**
 * Screenshot regression for every story x brand x theme (light/dark/black) x locale
 * (en LTR / ar RTL), at phone and desktop size: many components change layout on
 * phones (Table becomes cards, AppShell swaps the sidebar for BottomNav).
 *
 * Baselines are not committed (about 1,800 full-page PNGs). CI keeps them as an
 * artifact of the latest main run and compares pull requests against it; see
 * .github/workflows/ci.yml and apps/showcase/README.md.
 */

/** Text catalogues: no component visuals, and very tall pages. Covered by axe only. */
const SKIP_VISUAL = new Set(['system-messages--catalogue-browser']);

/** Fixed clock so "today" in date pickers and relative times never drift. */
const FIXED_NOW = new Date('2026-06-15T09:30:00Z');

test.describe('visual: every story x brand x theme x locale', () => {
  for (const story of STORIES) {
    if (SKIP_VISUAL.has(story.id)) continue;

    for (const brand of BRANDS) {
      test(`${story.id} [${brand}]`, async ({ page }, testInfo) => {
        await page.clock.setFixedTime(FIXED_NOW);

        let first = true;
        for (const { theme, locale } of THEME_LOCALE_PAIRS) {
          const globals = { brand, theme, locale };
          const name = `${story.id}--${brand}-${theme}-${directionFor(locale)}.png`;
          await test.step(name, async () => {
            if (first) {
              await openStory(page, story.id, globals);
              first = false;
            } else {
              await applyGlobals(page, globals);
            }

            if (testInfo.project.name === 'phone') {
              const overflow = await page.evaluate(
                () => document.documentElement.scrollWidth - window.innerWidth,
              );
              expect
                .soft(overflow, `Horizontal overflow on phone for ${name}`)
                .toBeLessThanOrEqual(2);
            }

            await expect.soft(page).toHaveScreenshot(name, { fullPage: true });
          });
        }
      });
    }
  }
});
