import { expect, test } from '@playwright/test';
import { LOCALES, STORIES, applyGlobals, openStory } from './support/storybook';

/** Stories with buttons inside fields: password toggle, number steps, date and time pickers. */
const STORY_TITLES = ['Components/Inputs & Validation', 'Components/Dates & Times'];
const STORY_IDS = STORIES.filter((story) => STORY_TITLES.includes(story.title)).map(
  (story) => story.id,
);

/**
 * Buttons inside a field look 32px but must take presses across a full touch target
 * (44px). A pseudo-element makes the hit area, and screenshots can't show it, so this
 * asks the page which element sits under points near the edge of a 44px square
 * centred on each button.
 */
test.describe('Buttons inside fields', () => {
  test('cover a 44px touch target', async ({ page }) => {
    expect(STORY_IDS.length).toBeGreaterThan(0);
    let checked = 0;
    for (const storyId of STORY_IDS) {
      await openStory(page, storyId, { brand: 'sifr', theme: 'light', locale: 'en' });
      for (const locale of LOCALES) {
        await applyGlobals(page, { brand: 'sifr', theme: 'light', locale });
        const misses = await page.evaluate(() => {
          const reach = 21; // just under half of 44px, to stay clear of rounding
          const found: string[] = [];
          const buttons = [...document.querySelectorAll<HTMLElement>('.sl-control__action')];
          for (const button of buttons) {
            const r = button.getBoundingClientRect();
            if (r.width === 0 || r.height === 0) continue;
            button.scrollIntoView({ block: 'center', inline: 'center' });
            const box = button.getBoundingClientRect();
            const cx = box.left + box.width / 2;
            const cy = box.top + box.height / 2;
            const points: [number, number][] = [
              [cx - reach, cy],
              [cx + reach, cy],
              [cx, cy - reach],
              [cx, cy + reach],
            ];
            for (const [x, y] of points) {
              const hit = document.elementFromPoint(x, y);
              if (!hit || !button.contains(hit)) {
                found.push(
                  `${button.getAttribute('aria-label') ?? button.textContent ?? 'button'} at ${Math.round(x - cx)},${Math.round(y - cy)}: ${hit?.className || hit?.tagName || 'nothing'}`,
                );
              }
            }
          }
          return { count: buttons.length, found };
        });
        checked += misses.count;
        expect(misses.found, `${storyId} (${locale})`).toEqual([]);
      }
    }
    expect(checked, 'found buttons inside fields to check').toBeGreaterThan(0);
  });
});
