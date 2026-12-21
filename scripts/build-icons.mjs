/**
 * Builds favicon and PWA icon sets for each brand from the approved marks in logos/.
 *
 *   node scripts/build-icons.mjs          write packages/ui/icons/
 *   node scripts/build-icons.mjs --check  fail if the committed icons are out of date
 *
 * Each brand gets:
 *   favicon.svg            the mark as is (rounded tile), for modern browsers
 *   favicon-32.png         for browsers without SVG favicons
 *   apple-touch-icon.png   180px, square: iOS rounds the corners itself
 *   icon-192.png, icon-512.png            rounded tile, for the web manifest ("any")
 *   icon-maskable-512.png  square, glyph inside the safe zone, for "maskable"
 *   manifest.json          the icons entries and theme colour for site.webmanifest
 *   og-default.png         1200x630 link preview with the lockup, for pages without
 *                          their own (build per-page ones with @silsilalabs/ui/og)
 */
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { Resvg } from '@resvg/resvg-js';
import { getNativePalette } from '../packages/tokens/dist/tokens.native.js';

const root = new URL('../', import.meta.url);
const logos = new URL('logos/', root);
const outDir = new URL('packages/ui/icons/', root);
const BRANDS = ['silsila', 'sifr', 'qadr', 'zewar', 'khabar', 'sabr'];
const check = process.argv.includes('--check');

/** The tile colour, from the mark's first rect, for theme_color and background_color. */
const tileColor = (svg) => /<rect[^>]*fill="(#[0-9A-Fa-f]{6})"/.exec(svg)?.[1] ?? '#251C28';

/** Full-bleed square version of a rounded-tile mark (for Apple icons). */
const squared = (svg) => svg.replace(/(<rect[^>]*?)\s+rx="[^"]*"/, '$1');

/**
 * Maskable version: full-bleed square with the glyph shrunk to 80% around the
 * centre, so launchers that crop to a circle (the safe zone) keep all of it.
 */
const maskable = (svg) => {
  const square = squared(svg);
  const tile = /<rect[^>]*\/>/.exec(square)?.[0] ?? '';
  const start = square.indexOf(tile) + tile.length;
  const end = square.lastIndexOf('</svg>');
  const width = Number(/viewBox="[\d.]+ [\d.]+ ([\d.]+)/.exec(square)?.[1] ?? 128);
  const inset = Math.round(width * 0.1 * 100) / 100;
  return `${square.slice(0, start)}\n  <g transform="translate(${inset} ${inset}) scale(0.8)">${square.slice(start, end)}</g>\n</svg>\n`;
};

const png = (svg, size) =>
  new Resvg(svg, { fitTo: { mode: 'width', value: size }, font: { loadSystemFonts: false } })
    .render()
    .asPng();

const NAMES = {
  silsila: 'Silsila Labs',
  sifr: 'Sifr',
  qadr: 'Qadr',
  zewar: 'Zewar',
  khabar: 'Khabar',
  sabr: 'Sabr',
};

/** Default link preview: brand canvas, accent bar and the lockup, centred. No live text. */
const ogDefault = (brand) => {
  const palette = getNativePalette(brand === 'silsila' ? 'neutral' : brand, 'light');
  const lockup = readFileSync(new URL(`${brand}-lockup.svg`, logos), 'utf8')
    .replace(/<\?xml[^>]*>/, '')
    .replace(/<title[^>]*>[\s\S]*?<\/title>/g, '');
  const [, , w, h] = (/viewBox="([^"]+)"/.exec(lockup)?.[1] ?? '0 0 128 128')
    .split(/\s+/)
    .map(Number);
  const height = 160;
  const width = Math.round((height * w) / h);
  const nested = lockup.replace(
    /<svg\b([^>]*)>/,
    (_m, attrs) =>
      `<svg${attrs.replace(/\s(role|aria-labelledby)="[^"]*"/g, '')} x="${(1200 - width) / 2}" y="${(630 - height) / 2}" width="${width}" height="${height}">`,
  );
  return `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">
  <rect width="1200" height="630" fill="${palette.canvas}"/>
  <rect width="16" height="630" fill="${palette.iconBg}"/>
  ${nested}
</svg>
`;
};

let stale = false;
function emit(path, content) {
  const target = new URL(path, outDir);
  if (check) {
    if (!existsSync(target)) {
      console.error(`Missing icon: packages/ui/icons/${path}. Run node scripts/build-icons.mjs.`);
      stale = true;
    } else if (typeof content === 'string' && readFileSync(target, 'utf8') !== content) {
      console.error(`Out of date: packages/ui/icons/${path}. Run node scripts/build-icons.mjs.`);
      stale = true;
    }
    return;
  }
  mkdirSync(new URL('.', target), { recursive: true });
  writeFileSync(target, content);
}

for (const brand of BRANDS) {
  const svg = readFileSync(new URL(`${brand}.svg`, logos), 'utf8');
  const square = squared(svg);
  const color = tileColor(svg);
  emit(`${brand}/favicon.svg`, svg);
  // PNGs are compared by existence only: rasterisers differ by a pixel between versions.
  emit(`${brand}/favicon-32.png`, png(svg, 32));
  emit(`${brand}/apple-touch-icon.png`, png(square, 180));
  emit(`${brand}/icon-192.png`, png(svg, 192));
  emit(`${brand}/icon-512.png`, png(svg, 512));
  emit(`${brand}/icon-maskable-512.png`, png(maskable(svg), 512));
  emit(`${brand}/og-default.png`, png(ogDefault(brand), 1200));
  emit(
    `${brand}/manifest.json`,
    `${JSON.stringify(
      {
        name: NAMES[brand],
        theme_color: color,
        background_color: color,
        icons: [
          { src: 'icon-192.png', sizes: '192x192', type: 'image/png', purpose: 'any' },
          { src: 'icon-512.png', sizes: '512x512', type: 'image/png', purpose: 'any' },
          {
            src: 'icon-maskable-512.png',
            sizes: '512x512',
            type: 'image/png',
            purpose: 'maskable',
          },
          { src: 'favicon.svg', sizes: 'any', type: 'image/svg+xml', purpose: 'any' },
        ],
      },
      null,
      2,
    )}\n`,
  );
}

if (stale) process.exitCode = 1;
else if (!check) console.log(`Wrote icons for ${BRANDS.join(', ')} to packages/ui/icons/`);
