import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import {
  BRANDS,
  STORIES,
  THEME_LOCALE_PAIRS,
  applyGlobals,
  isScreenStory,
  openStory,
} from './support/storybook.js';

/**
 * Page-level rules that only make sense for a whole page. Component stories render
 * a fragment on a bare canvas, so they have no <main>, <h1> or landmarks by design.
 * Example screens are full pages and keep every rule.
 */
const PAGE_ONLY_RULES = ['region', 'landmark-one-main', 'page-has-heading-one'];

interface Finding {
  readonly combo: string;
  readonly rule: string;
  readonly impact: string | null | undefined;
  readonly help: string;
  readonly nodes: readonly { target: string; summary: string | undefined }[];
}

test.describe('axe: every story x brand x theme (light/dark/black) x locale (en/ar)', () => {
  for (const story of STORIES) {
    for (const brand of BRANDS) {
      test(`${story.id} [${brand}]`, async ({ page }, testInfo) => {
        const findings: Finding[] = [];
        let first = true;

        for (const { theme, locale } of THEME_LOCALE_PAIRS) {
          const globals = { brand, theme, locale };
          const combo = `${brand}/${theme}/${locale}`;
          await test.step(combo, async () => {
            if (first) {
              await openStory(page, story.id, globals);
              first = false;
            } else {
              await applyGlobals(page, globals);
            }

            const builder = new AxeBuilder({ page });
            if (!isScreenStory(story.id)) builder.disableRules(PAGE_ONLY_RULES);
            const results = await builder.analyze();

            for (const v of results.violations) {
              findings.push({
                combo,
                rule: v.id,
                impact: v.impact,
                help: v.help,
                nodes: v.nodes.map((n) => ({
                  target: n.target.join(' '),
                  summary: n.failureSummary,
                })),
              });
            }
          });
        }

        if (findings.length > 0) {
          await testInfo.attach('axe-findings.json', {
            body: JSON.stringify(findings, null, 2),
            contentType: 'application/json',
          });
        }
        expect(
          findings,
          `axe violations in ${testInfo.project.name}/${story.id}:\n${JSON.stringify(findings, null, 2)}`,
        ).toEqual([]);
      });
    }
  }
});
