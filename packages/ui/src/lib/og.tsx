import { getNativePalette, type NativeBrandName } from '@silsilalabs/tokens/native';
import type { CSSProperties, ReactElement } from 'react';
import khabarLockupDark from '../../logos/khabar-lockup-on-dark.svg?raw';
import khabarLockup from '../../logos/khabar-lockup.svg?raw';
import qadrLockupDark from '../../logos/qadr-lockup-on-dark.svg?raw';
import qadrLockup from '../../logos/qadr-lockup.svg?raw';
import sabrLockupDark from '../../logos/sabr-lockup-on-dark.svg?raw';
import sabrLockup from '../../logos/sabr-lockup.svg?raw';
import sifrLockupDark from '../../logos/sifr-lockup-on-dark.svg?raw';
import sifrLockup from '../../logos/sifr-lockup.svg?raw';
import silsilaLockupDark from '../../logos/silsila-lockup-on-dark.svg?raw';
import silsilaLockup from '../../logos/silsila-lockup.svg?raw';
import zewarLockupDark from '../../logos/zewar-lockup-on-dark.svg?raw';
import zewarLockup from '../../logos/zewar-lockup.svg?raw';
import type { BuiltinLogoBrand } from './logos.js';

/**
 * Open Graph / link preview images per brand.
 *
 * - `ogImageSvg()` returns a 1200x630 SVG string. Turn it into a PNG on the server with
 *   any SVG renderer (resvg, sharp) and the brand's font loaded.
 * - `<OgImage />` returns the same layout as plain flexbox elements with inline styles,
 *   for `ImageResponse` from `next/og` or `@vercel/og` (satori), which can't read CSS
 *   variables.
 *
 * Colours come from the brand's token palette, so they follow token changes.
 */

export type OgBrand = BuiltinLogoBrand;
export type OgTheme = 'light' | 'dark';

export interface OgImageOptions {
  /** Which app's logo and colours to use. */
  readonly brand: OgBrand;
  /** The page title, wrapped onto up to three lines. */
  readonly title: string;
  /** A sentence under the title, wrapped onto up to two lines. */
  readonly description?: string;
  /** A short line above the title, such as a section name. */
  readonly eyebrow?: string;
  /** Defaults to `light`. */
  readonly theme?: OgTheme;
  /** Right-to-left layout for Arabic. Defaults to `ltr`. */
  readonly dir?: 'ltr' | 'rtl';
  /** Defaults to 1200. */
  readonly width?: number;
  /** Defaults to 630. */
  readonly height?: number;
  /** Font stack for the text. Defaults to the library's UI font stack. */
  readonly fontFamily?: string;
}

export const OG_IMAGE_SIZE = { width: 1200, height: 630 } as const;

export const OG_BRANDS: readonly OgBrand[] = ['silsila', 'sifr', 'qadr', 'zewar', 'khabar', 'sabr'];

const DEFAULT_FONT =
  'Inter, "Noto Sans Arabic", "IBM Plex Sans Arabic", system-ui, "Segoe UI", Roboto, sans-serif';

/** Raw lockup markup per brand, for light and dark backgrounds. */
const LOCKUPS: Readonly<Record<OgBrand, readonly [light: string, dark: string]>> = {
  silsila: [silsilaLockup, silsilaLockupDark],
  sifr: [sifrLockup, sifrLockupDark],
  qadr: [qadrLockup, qadrLockupDark],
  zewar: [zewarLockup, zewarLockupDark],
  khabar: [khabarLockup, khabarLockupDark],
  sabr: [sabrLockup, sabrLockupDark],
};

const PALETTE_BRAND: Readonly<Record<OgBrand, NativeBrandName>> = {
  silsila: 'neutral',
  sifr: 'sifr',
  qadr: 'qadr',
  zewar: 'zewar',
  khabar: 'khabar',
  sabr: 'sabr',
};

export interface OgImageColors {
  readonly background: string;
  readonly text: string;
  readonly muted: string;
  readonly accent: string;
  readonly highlight: string;
}

/** The colours an Open Graph image uses for a brand and theme, as hex values. */
export function ogImageColors(brand: OgBrand, theme: OgTheme = 'light'): OgImageColors {
  const palette = getNativePalette(PALETTE_BRAND[brand], theme);
  return {
    background: palette.canvas,
    text: palette.text,
    muted: palette.muted,
    accent: palette.iconBg,
    highlight: palette.highlight,
  };
}

function lockupMarkup(brand: OgBrand, theme: OgTheme): string {
  return LOCKUPS[brand][theme === 'dark' ? 1 : 0];
}

/** The brand's lockup (mark and name) as an SVG data URI, for light or dark backgrounds. */
export function ogLogoDataUri(brand: OgBrand, theme: OgTheme = 'light'): string {
  return `data:image/svg+xml,${encodeURIComponent(lockupMarkup(brand, theme))}`;
}

function viewBoxRatio(svg: string): number {
  const box = /viewBox=["']([\d.\s-]+)["']/.exec(svg)?.[1]?.trim().split(/\s+/).map(Number);
  const w = box?.[2];
  const h = box?.[3];
  return w && h ? w / h : 1;
}

const LOGO_HEIGHT = 72;
const TITLE_SIZE = 64;
const TITLE_LINE = 1.15;
const DESCRIPTION_SIZE = 30;
const DESCRIPTION_LINE = 1.35;
const EYEBROW_SIZE = 26;
const ACCENT_BAR = 16;

/** Rough wrap by average glyph width; good enough for titles, not for long copy. */
export function wrapText(text: string, maxWidth: number, fontSize: number, maxLines: number) {
  const average = fontSize * (/[\u0600-\u06FF]/.test(text) ? 0.5 : 0.54);
  const perLine = Math.max(1, Math.floor(maxWidth / average));
  const words = text.trim().split(/\s+/).filter(Boolean);
  const lines: string[] = [];
  let current = '';
  for (const word of words) {
    const next = current ? `${current} ${word}` : word;
    if (next.length <= perLine || !current) {
      current = next.length > perLine ? next.slice(0, perLine) : next;
    } else {
      lines.push(current);
      current = word.length > perLine ? word.slice(0, perLine) : word;
    }
  }
  if (current) lines.push(current);
  if (lines.length > maxLines) {
    const kept = lines.slice(0, maxLines);
    const last = kept[maxLines - 1] ?? '';
    kept[maxLines - 1] = `${last.slice(0, Math.max(0, perLine - 1)).trimEnd()}…`;
    return kept;
  }
  return lines;
}

function escapeXml(value: string) {
  return value
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function layout(options: OgImageOptions) {
  const width = options.width ?? OG_IMAGE_SIZE.width;
  const height = options.height ?? OG_IMAGE_SIZE.height;
  const theme = options.theme ?? 'light';
  const pad = Math.round(width * 0.06);
  const textWidth = width - pad * 2 - ACCENT_BAR;
  return {
    width,
    height,
    theme,
    pad,
    rtl: options.dir === 'rtl',
    colors: ogImageColors(options.brand, theme),
    font: options.fontFamily ?? DEFAULT_FONT,
    logo: ogLogoDataUri(options.brand, theme),
    logoMarkup: lockupMarkup(options.brand, theme),
    title: wrapText(options.title, textWidth, TITLE_SIZE, 3),
    description: options.description
      ? wrapText(options.description, textWidth, DESCRIPTION_SIZE, 2)
      : [],
    eyebrow: options.eyebrow?.trim() || undefined,
  };
}

/** A 1200x630 link preview image as an SVG string. */
export function ogImageSvg(options: OgImageOptions): string {
  const l = layout(options);
  const raw = l.logoMarkup;
  const logoWidth = Math.round(LOGO_HEIGHT * viewBoxRatio(raw));
  const start = l.rtl ? l.width - l.pad : l.pad + ACCENT_BAR;
  const anchor = l.rtl ? 'end' : 'start';
  const logoX = l.rtl ? l.width - l.pad - logoWidth : l.pad + ACCENT_BAR;
  // Nest the lockup as its own <svg>, without its title, so ids can't clash.
  const logo = raw
    .replace(/<\?xml[^>]*>/, '')
    .replace(/<title[^>]*>[\s\S]*?<\/title>/g, '')
    .replace(
      /<svg\b([^>]*)>/,
      (_m, attrs: string) =>
        `<svg${attrs.replace(/\s(role|aria-labelledby|width|height|x|y)="[^"]*"/g, '')} x="${logoX}" y="${l.pad}" width="${logoWidth}" height="${LOGO_HEIGHT}">`,
    );

  const blocks: string[] = [];
  const descHeight = l.description.length * DESCRIPTION_SIZE * DESCRIPTION_LINE;
  const titleHeight = l.title.length * TITLE_SIZE * TITLE_LINE;
  let y = l.height - l.pad - descHeight - (l.description.length ? 24 : 0) - titleHeight;
  if (l.eyebrow) {
    blocks.push(
      `<text x="${start}" y="${Math.round(y - 24)}" font-size="${EYEBROW_SIZE}" font-weight="600" fill="${l.colors.muted}">${escapeXml(l.eyebrow)}</text>`,
    );
  }
  for (const line of l.title) {
    y += TITLE_SIZE * TITLE_LINE;
    blocks.push(
      `<text x="${start}" y="${Math.round(y - TITLE_SIZE * 0.25)}" font-size="${TITLE_SIZE}" font-weight="700" fill="${l.colors.text}">${escapeXml(line)}</text>`,
    );
  }
  if (l.description.length) y += 24;
  for (const line of l.description) {
    y += DESCRIPTION_SIZE * DESCRIPTION_LINE;
    blocks.push(
      `<text x="${start}" y="${Math.round(y - DESCRIPTION_SIZE * 0.35)}" font-size="${DESCRIPTION_SIZE}" fill="${l.colors.muted}">${escapeXml(line)}</text>`,
    );
  }

  const barX = l.rtl ? l.width - ACCENT_BAR : 0;
  return [
    `<svg xmlns="http://www.w3.org/2000/svg" width="${l.width}" height="${l.height}" viewBox="0 0 ${l.width} ${l.height}" role="img" aria-label="${escapeXml(options.title)}">`,
    `<rect width="${l.width}" height="${l.height}" fill="${l.colors.background}"/>`,
    `<rect x="${barX}" width="${ACCENT_BAR}" height="${l.height}" fill="${l.colors.accent}"/>`,
    `<circle cx="${l.rtl ? l.pad + 12 : l.width - l.pad - 12}" cy="${l.pad + 12}" r="12" fill="${l.colors.highlight}"/>`,
    logo,
    `<g font-family="${escapeXml(l.font)}" text-anchor="${anchor}"${l.rtl ? ' direction="rtl"' : ''}>`,
    ...blocks,
    '</g>',
    '</svg>',
  ].join('\n');
}

/**
 * The same layout as `ogImageSvg`, as elements for `ImageResponse` (satori). Every
 * element with more than one child is a flex container, as satori requires.
 */
export function OgImage(options: OgImageOptions): ReactElement {
  const l = layout(options);
  const logoWidth = Math.round(LOGO_HEIGHT * viewBoxRatio(l.logoMarkup));
  const align = l.rtl ? 'flex-end' : 'flex-start';
  const textAlign: CSSProperties['textAlign'] = l.rtl ? 'right' : 'left';
  return (
    <div
      style={{
        display: 'flex',
        flexDirection: l.rtl ? 'row-reverse' : 'row',
        width: l.width,
        height: l.height,
        backgroundColor: l.colors.background,
        fontFamily: l.font,
      }}
    >
      <div
        style={{
          display: 'flex',
          width: ACCENT_BAR,
          height: '100%',
          backgroundColor: l.colors.accent,
        }}
      />
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          justifyContent: 'space-between',
          alignItems: align,
          flexGrow: 1,
          padding: l.pad,
        }}
      >
        <div
          style={{
            display: 'flex',
            flexDirection: l.rtl ? 'row-reverse' : 'row',
            justifyContent: 'space-between',
            alignItems: 'flex-start',
            width: '100%',
          }}
        >
          <img src={l.logo} width={logoWidth} height={LOGO_HEIGHT} alt="" />
          <div
            style={{
              display: 'flex',
              width: 24,
              height: 24,
              borderRadius: 12,
              backgroundColor: l.colors.highlight,
            }}
          />
        </div>
        <div style={{ display: 'flex', flexDirection: 'column', alignItems: align, gap: 24 }}>
          {l.eyebrow !== undefined && (
            <div
              style={{
                display: 'flex',
                fontSize: EYEBROW_SIZE,
                fontWeight: 600,
                color: l.colors.muted,
                textAlign,
              }}
            >
              {l.eyebrow}
            </div>
          )}
          <div
            style={{
              display: 'flex',
              fontSize: TITLE_SIZE,
              fontWeight: 700,
              lineHeight: TITLE_LINE,
              color: l.colors.text,
              textAlign,
            }}
          >
            {l.title.join(' ')}
          </div>
          {l.description.length > 0 && (
            <div
              style={{
                display: 'flex',
                fontSize: DESCRIPTION_SIZE,
                lineHeight: DESCRIPTION_LINE,
                color: l.colors.muted,
                textAlign,
              }}
            >
              {l.description.join(' ')}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
