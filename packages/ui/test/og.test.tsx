import { Resvg } from '@resvg/resvg-js';
import { renderToStaticMarkup } from 'react-dom/server';
import { describe, expect, it } from 'vitest';
import {
  OG_BRANDS,
  OG_IMAGE_SIZE,
  OgImage,
  ogImageColors,
  ogImageSvg,
  ogLogoDataUri,
  wrapText,
} from '../src/lib/og.js';

describe('Open Graph images', () => {
  it('builds a 1200x630 SVG with the escaped title and the brand colours', () => {
    const svg = ogImageSvg({
      brand: 'sifr',
      title: 'Budgets & goals <for> two',
      description: 'Track spending together.',
      eyebrow: 'Sifr',
    });
    const colors = ogImageColors('sifr');
    expect(svg).toMatch(/^<svg[^>]*width="1200" height="630"/);
    expect(svg).toContain('Budgets &amp; goals &lt;for&gt; two');
    expect(svg).toContain(`fill="${colors.background}"`);
    expect(svg).toContain(`fill="${colors.accent}"`);
    expect(svg).toContain('Track spending together.');
    expect(svg).not.toContain('<title');
  });

  it('switches to the dark palette and the on-dark lockup', () => {
    const light = ogImageColors('zewar', 'light');
    const dark = ogImageColors('zewar', 'dark');
    expect(dark.background).not.toBe(light.background);
    expect(ogImageSvg({ brand: 'zewar', title: 'Gold', theme: 'dark' })).toContain(
      `fill="${dark.background}"`,
    );
    expect(ogLogoDataUri('zewar', 'dark')).not.toBe(ogLogoDataUri('zewar', 'light'));
    expect(ogLogoDataUri('zewar')).toMatch(/^data:image\/svg\+xml,/);
  });

  it('lays text out right to left for Arabic', () => {
    const svg = ogImageSvg({ brand: 'qadr', title: 'ميزانية الأسرة', dir: 'rtl' });
    expect(svg).toContain('text-anchor="end"');
    expect(svg).toContain('direction="rtl"');
    expect(svg).toContain('ميزانية الأسرة');
  });

  it('wraps long titles and cuts them at three lines', () => {
    const lines = wrapText('word '.repeat(80), 1000, 64, 3);
    expect(lines).toHaveLength(3);
    expect(lines[2]).toMatch(/…$/);
    expect(wrapText('Short title', 1000, 64, 3)).toEqual(['Short title']);
  });

  it('renders to a PNG for every brand', () => {
    for (const brand of OG_BRANDS) {
      const png = new Resvg(ogImageSvg({ brand, title: 'Hello' }), {
        font: { loadSystemFonts: false },
      })
        .render()
        .asPng();
      // PNG signature, then the IHDR width and height.
      expect(png.subarray(1, 4).toString()).toBe('PNG');
      expect(png.readUInt32BE(16)).toBe(OG_IMAGE_SIZE.width);
      expect(png.readUInt32BE(20)).toBe(OG_IMAGE_SIZE.height);
    }
  });

  it('gives satori flex containers wherever an element has more than one child', () => {
    const element = OgImage({
      brand: 'khabar',
      title: 'New episodes',
      description: 'Three shows updated tonight.',
      eyebrow: 'Khabar',
    });
    const html = renderToStaticMarkup(element);
    expect(html).toContain('New episodes');
    expect(html).toContain('<img');
    const doc = new DOMParser().parseFromString(html, 'text/html');
    for (const el of Array.from(doc.body.querySelectorAll('div'))) {
      if (el.children.length > 1) expect(el.getAttribute('style')).toContain('display:flex');
    }
  });
});
