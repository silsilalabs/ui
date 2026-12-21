import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import type { Page } from '@playwright/test';

/** Every brand palette the showcase toolbar offers, including the unbranded neutral. */
export const BRANDS = ['sifr', 'zewar', 'khabar', 'sabr', 'neutral'] as const;
export const THEMES = ['light', 'dark', 'black'] as const;
/** English (LTR) and Arabic (RTL). */
export const LOCALES = ['en', 'ar'] as const;

export type Brand = (typeof BRANDS)[number];
export type Theme = (typeof THEMES)[number];
export type Locale = (typeof LOCALES)[number];

export interface Globals {
  readonly brand: Brand;
  readonly theme: Theme;
  readonly locale: Locale;
}

/** Every theme x locale pair, in a stable order. */
export const THEME_LOCALE_PAIRS: readonly { theme: Theme; locale: Locale }[] = THEMES.flatMap(
  (theme) => LOCALES.map((locale) => ({ theme, locale })),
);

export function directionFor(locale: Locale): 'ltr' | 'rtl' {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

interface IndexEntry {
  readonly type: string;
  readonly id: string;
  readonly title: string;
  readonly name: string;
}

const INDEX_PATH = resolve(import.meta.dirname, '..', '..', 'storybook-static', 'index.json');

/** Every story in the built showcase, sorted by id. */
export const STORIES: readonly IndexEntry[] = Object.values(
  (JSON.parse(readFileSync(INDEX_PATH, 'utf8')) as { entries: Record<string, IndexEntry> }).entries,
)
  .filter((entry) => entry.type === 'story')
  .sort((a, b) => a.id.localeCompare(b.id));

/** Full-page example screens (they own their landmarks and h1). */
export function isScreenStory(storyId: string): boolean {
  return storyId.startsWith('screens-');
}

/** Load a story in the bare preview iframe with the given globals. */
export async function openStory(page: Page, storyId: string, globals: Globals): Promise<void> {
  const params = new URLSearchParams({
    id: storyId,
    viewMode: 'story',
    globals: `brand:${globals.brand};theme:${globals.theme};locale:${globals.locale};reducedMotion:reduce;deviceView:single`,
  });
  await page.goto(`/iframe.html?${params.toString()}`, { waitUntil: 'networkidle' });
  await page.waitForSelector('#storybook-root > *', { state: 'visible' });
  // Storybook's hidden error/no-preview panels sit before #storybook-root and hold
  // external links, which makes axe treat an app's skip link as ordinary content.
  // They are harness chrome, never shipped, so drop them once the story is shown.
  await page.evaluate(() => {
    document.querySelectorAll('.sb-errordisplay, .sb-nopreview').forEach((el) => el.remove());
  });
  await waitForGlobals(page, globals);
}

/**
 * Switch brand, theme and locale on an already loaded story without reloading,
 * through the Storybook channel the toolbar uses. Much faster than page.goto.
 */
export async function applyGlobals(page: Page, globals: Globals): Promise<void> {
  await page.evaluate((g) => {
    const channel = (
      window as unknown as {
        __STORYBOOK_ADDONS_CHANNEL__: { emit: (event: string, payload: unknown) => void };
      }
    ).__STORYBOOK_ADDONS_CHANNEL__;
    channel.emit('updateGlobals', {
      globals: { brand: g.brand, theme: g.theme, locale: g.locale },
    });
  }, globals);
  await waitForGlobals(page, globals);
}

async function waitForGlobals(page: Page, globals: Globals): Promise<void> {
  await page.waitForFunction(
    ([brand, theme, dir]) => {
      const html = document.documentElement;
      return (
        (html.dataset['brand'] ?? 'neutral') === brand &&
        html.dataset['theme'] === theme &&
        html.dir === dir
      );
    },
    [globals.brand, globals.theme, directionFor(globals.locale)] as const,
  );
  // Let React commit and the browser paint the new tokens and fonts.
  await page.evaluate(async () => {
    await document.fonts.ready;
    await new Promise((r) => requestAnimationFrame(() => requestAnimationFrame(r)));
  });
}
