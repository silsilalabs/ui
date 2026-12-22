import { expect, test } from '@playwright/test';
import { BRANDS, LOCALES, applyGlobals, openStory } from './support/storybook';

const STORY = 'components-flows-codes--horizontal-steps';

interface Box {
  readonly left: number;
  readonly right: number;
  readonly top: number;
  readonly bottom: number;
}

interface StepGeometry {
  readonly marker: Box;
  readonly text: Box;
  readonly connector: Box | null;
}

/**
 * On wide screens each line between steps must sit in the gap after one step's circle
 * and text and before the next step's circle, in both directions. Screenshots alone
 * would just record a line drawn through a label as the baseline.
 */
test.describe('Stepper horizontal layout', () => {
  for (const brand of BRANDS) {
    test(`${brand}: connectors stay between steps`, async ({ page }, testInfo) => {
      test.skip(testInfo.project.name !== 'desktop', 'Phones stack the steps without lines');
      await openStory(page, STORY, { brand, theme: 'light', locale: 'en' });
      for (const locale of LOCALES) {
        await applyGlobals(page, { brand, theme: 'light', locale });
        const steppers = await page.getByTestId('horizontal-stepper').evaluateAll((navs) => {
          const box = (el: Element): Box => {
            const r = el.getBoundingClientRect();
            return { left: r.left, right: r.right, top: r.top, bottom: r.bottom };
          };
          return navs.map((nav) =>
            [...nav.querySelectorAll('.sl-stepper__step')].map((step): StepGeometry => {
              const connector = step.querySelector('.sl-stepper__connector');
              return {
                marker: box(step.querySelector('.sl-stepper__marker')!),
                text: box(step.querySelector('.sl-stepper__text')!),
                connector: connector ? box(connector) : null,
              };
            }),
          );
        });
        expect(steppers.length).toBeGreaterThan(0);
        const rtl = locale === 'ar';
        for (const steps of steppers) {
          steps.forEach((step, i) => {
            const label = `${locale} step ${i + 1}`;
            const next = steps[i + 1];
            if (!next) {
              expect(step.connector, `${label}: last step has no line`).toBeNull();
              return;
            }
            const line = step.connector;
            expect(line, `${label}: has a line`).not.toBeNull();
            if (!line) return;
            expect(line.right - line.left, `${label}: line is visible`).toBeGreaterThan(8);
            // The line runs level with the middle of the circles.
            const middle = (step.marker.top + step.marker.bottom) / 2;
            expect(
              Math.abs((line.top + line.bottom) / 2 - middle),
              `${label}: centred`,
            ).toBeLessThan(2);
            if (rtl) {
              expect(line.right, `${label}: after the text`).toBeLessThanOrEqual(step.text.left);
              expect(line.right, `${label}: after the circle`).toBeLessThanOrEqual(
                step.marker.left,
              );
              expect(line.left, `${label}: before the next circle`).toBeGreaterThanOrEqual(
                next.marker.right,
              );
            } else {
              expect(line.left, `${label}: after the text`).toBeGreaterThanOrEqual(step.text.right);
              expect(line.left, `${label}: after the circle`).toBeGreaterThanOrEqual(
                step.marker.right,
              );
              expect(line.right, `${label}: before the next circle`).toBeLessThanOrEqual(
                next.marker.left,
              );
            }
          });
        }
      }
    });
  }
});
