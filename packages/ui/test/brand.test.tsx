import { render, screen, waitFor } from '@testing-library/react';
import axe from 'axe-core';
import { describe, expect, it } from 'vitest';
import {
  AppIcon,
  Logo,
  ThemeProvider,
  getLoadedLogoAssets,
  loadLogoAssets,
  registerLogoAssets,
} from '../src/index.js';
import { khabarLogos } from '../src/lib/logo-assets/khabar.js';

async function expectNoAxeViolations(container: HTMLElement) {
  const results = await axe.run(container, { rules: { 'color-contrast': { enabled: false } } });
  expect(results.violations).toEqual([]);
}

describe('per-brand logo loading', () => {
  it('only loads the brands that are rendered', async () => {
    render(<Logo brand="silsila" variant="mark" />);
    await waitFor(() => expect(getLoadedLogoAssets('silsila')).toBeDefined());
    // Runs first in this file: no other brand has been requested yet.
    for (const other of ['qadr', 'sabr', 'sifr', 'zewar', 'khabar'] as const) {
      expect(getLoadedLogoAssets(other)).toBeUndefined();
    }
  });

  it.each(['sifr', 'zewar'] as const)(
    'renders the built-in %s mark, not another brand’s',
    async (brand) => {
      const { container } = render(<AppIcon brand={brand} />);
      const assets = await loadLogoAssets(brand);
      await waitFor(() =>
        expect(container.querySelector('img.sl-app-icon__img')).toHaveAttribute('src', assets.mark),
      );
      expect(assets.mark).not.toBe((await loadLogoAssets('qadr')).mark);
    },
  );

  it('names the AppIcon tile while its mark loads, then renders the brand mark image', async () => {
    const { container } = render(<AppIcon brand="sabr" size="lg" />);
    // Accessible name is present from the first render.
    expect(screen.getByRole('img', { name: 'Sabr' })).toBeInTheDocument();

    const img = await waitFor(() => {
      const el = container.querySelector('img.sl-app-icon__img');
      expect(el).not.toBeNull();
      return el as HTMLImageElement;
    });
    expect(img).toHaveAttribute('alt', 'Sabr');
    expect(img.getAttribute('src')).toBeTruthy();
    // Exactly one accessible image: the tile drops role=img once the <img> is in.
    expect(screen.getAllByRole('img', { name: 'Sabr' })).toHaveLength(1);
    await expectNoAxeViolations(container);
  });

  it('reserves space and keeps an accessible name while a Logo loads', async () => {
    const { container } = render(
      <ThemeProvider target="scoped" theme="dark">
        <Logo brand="qadr" variant="lockup" label="Qadr home" />
      </ThemeProvider>,
    );
    const logo = container.querySelector('.sl-logo');
    if (!getLoadedLogoAssets('qadr')) {
      expect(logo).toHaveAttribute('data-loading');
      expect(screen.getByRole('img', { name: 'Qadr home' })).toBe(logo);
    }
    const assets = await loadLogoAssets('qadr');
    await waitFor(() =>
      expect(container.querySelector('img.sl-logo__img')).toHaveAttribute(
        'src',
        assets['lockup-on-dark'],
      ),
    );
    expect(logo).not.toHaveAttribute('data-loading');
    expect(logo).not.toHaveAttribute('role');
  });

  it('uses a custom src synchronously without loading a built-in brand', () => {
    render(<AppIcon brand="zewar" src="/zewar.svg" label="Zewar" />);
    expect(screen.getByRole('img', { name: 'Zewar' })).toHaveAttribute('src', '/zewar.svg');
  });

  it('never picks the proposed Khabar mark automatically, but allows opting in', async () => {
    const first = render(<AppIcon brand="khabar" />);
    expect(screen.getByRole('img', { name: 'Khabar' })).toHaveClass('sl-app-icon');
    await expect(loadLogoAssets('khabar')).rejects.toThrow(/registerLogoAssets/);
    expect(first.container.querySelector('img')).toBeNull();
    first.unmount();

    registerLogoAssets('khabar', khabarLogos);
    const { container } = render(<AppIcon brand="khabar" />);
    expect(container.querySelector('img.sl-app-icon__img')).toHaveAttribute(
      'src',
      khabarLogos.mark,
    );
  });
});
