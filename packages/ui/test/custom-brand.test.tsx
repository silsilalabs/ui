import { render, screen } from '@testing-library/react';
import { afterEach, describe, expect, it } from 'vitest';
import {
  brandContrast,
  brandCss,
  Button,
  contrastRatio,
  defineBrand,
  ThemeProvider,
  useTheme,
} from '../src/index.js';

const tawfir = defineBrand('tawfir', {
  light: { primary: '#1F5C4A', onPrimary: '#FDF8F0', secondary: '#DCEFE8', onSecondary: '#173F33' },
  dark: { primary: '#8FD6BF', onPrimary: '#0B2A22', secondary: '#1D3B33', onSecondary: '#D6F3EA' },
});

afterEach(() => {
  delete document.documentElement.dataset.brand;
  document.head.querySelectorAll('style[data-sl-brand]').forEach((node) => node.remove());
});

describe('defineBrand', () => {
  it('rejects bad names, built-in names and colours that are not hex', () => {
    const roles = tawfir;
    expect(() => defineBrand('Tawfir', roles)).toThrow(/not a valid name/);
    expect(() => defineBrand('sifr', roles)).toThrow(/built-in/);
    expect(() =>
      defineBrand('x', { light: { ...roles.light, primary: 'green' }, dark: roles.dark }),
    ).toThrow(/light\.primary/);
  });

  it('writes layered CSS for light, dark, black, system and print', () => {
    const css = brandCss(tawfir);
    expect(css.startsWith('@layer sl.tokens {')).toBe(true);
    expect(css).toContain('[data-brand="tawfir"] {\n    --sl-icon-bg: #1F5C4A;');
    expect(css).toContain(
      '[data-brand="tawfir"][data-theme="black"] {\n    --sl-primary: #8FD6BF;',
    );
    expect(css).toContain('@media (prefers-color-scheme: dark)');
    expect(css).toContain('[data-brand="tawfir"][data-theme="system"]');
    expect(css).toContain('@media print');
    expect(css).not.toContain('undefined');
  });

  it('reports contrast for each text-on-accent pair', () => {
    expect(contrastRatio('#FFFFFF', '#000000')).toBeCloseTo(21, 0);
    const results = brandContrast(tawfir);
    expect(results).toHaveLength(5);
    expect(results.every((result) => result.passes)).toBe(true);
    const weak = defineBrand('weak', {
      light: {
        primary: '#BBBBBB',
        onPrimary: '#FFFFFF',
        secondary: '#EEEEEE',
        onSecondary: '#111111',
      },
      dark: tawfir.dark,
    });
    expect(brandContrast(weak).find((result) => result.pair === 'onPrimary/primary')?.passes).toBe(
      false,
    );
  });
});

describe('ThemeProvider customBrand', () => {
  function Name() {
    const { customBrand, brand } = useTheme();
    return (
      <p>
        {customBrand}/{brand}
      </p>
    );
  }

  it('sets data-brand on the document and adds the brand CSS', () => {
    render(
      <ThemeProvider customBrand={tawfir}>
        <Name />
        <Button>Save</Button>
      </ThemeProvider>,
    );
    expect(document.documentElement.dataset.brand).toBe('tawfir');
    expect(screen.getByText('tawfir/neutral')).toBeInTheDocument();
    const style = document.querySelector('style[data-sl-brand="tawfir"]');
    expect(style?.textContent).toContain('--sl-primary: #1F5C4A;');
  });

  it('sets data-brand on a scoped wrapper', () => {
    const { container } = render(
      <ThemeProvider customBrand={tawfir} target="scoped" theme="dark">
        <Button>Save</Button>
      </ThemeProvider>,
    );
    const scope = container.querySelector('.sl-theme-scope');
    expect(scope).toHaveAttribute('data-brand', 'tawfir');
    expect(scope).toHaveAttribute('data-theme', 'dark');
  });
});
