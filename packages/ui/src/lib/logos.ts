import { useEffect, useState } from 'react';

export type BuiltinLogoBrand = 'silsila' | 'sifr' | 'qadr' | 'sabr' | 'zewar' | 'khabar';
export type LogoVariant = 'mark' | 'mark-ink' | 'lockup' | 'lockup-on-dark';
export type LogoAssetSet = Readonly<Record<LogoVariant, string>>;

interface LogoModule {
  readonly default: LogoAssetSet;
}

/**
 * One lazy loader per brand. Bundlers split each into its own chunk, so an app
 * that renders only its own logo never downloads (or ships in its entry chunk)
 * the other brands' SVGs.
 */
const LOGO_LOADERS: Readonly<Record<BuiltinLogoBrand, () => Promise<LogoModule>>> = {
  silsila: () => import('./logo-assets/silsila.js'),
  sifr: () => import('./logo-assets/sifr.js'),
  qadr: () => import('./logo-assets/qadr.js'),
  sabr: () => import('./logo-assets/sabr.js'),
  zewar: () => import('./logo-assets/zewar.js'),
  khabar: () => import('./logo-assets/khabar.js'),
};

export const BUILTIN_LOGO_BRANDS = Object.keys(LOGO_LOADERS) as readonly BuiltinLogoBrand[];

export const LOGO_DEFAULT_ALT: Readonly<Record<BuiltinLogoBrand, string>> = {
  silsila: 'Silsila Labs',
  sifr: 'Sifr',
  qadr: 'Qadr',
  sabr: 'Sabr',
  zewar: 'Zewar',
  khabar: 'Khabar',
};

const cache = new Map<BuiltinLogoBrand, LogoAssetSet>();
const pending = new Map<BuiltinLogoBrand, Promise<LogoAssetSet>>();

export function isBuiltinLogoBrand(value: unknown): value is BuiltinLogoBrand {
  return typeof value === 'string' && Object.hasOwn(LOGO_LOADERS, value);
}

/** Returns the brand's logo files if they are already loaded (or registered). */
export function getLoadedLogoAssets(brand: BuiltinLogoBrand): LogoAssetSet | undefined {
  return cache.get(brand);
}

/**
 * Registers logo files synchronously, e.g. from `@silsilalabs/ui/logo-assets/sabr`,
 * so the first render (and server rendering) already shows the image.
 */
export function registerLogoAssets(brand: BuiltinLogoBrand, assets: LogoAssetSet): void {
  cache.set(brand, assets);
}

/** Loads (once) and caches one brand's logo files. Call early to avoid a blank first paint. */
export function loadLogoAssets(brand: BuiltinLogoBrand): Promise<LogoAssetSet> {
  const cached = cache.get(brand);
  if (cached) return Promise.resolve(cached);
  let promise = pending.get(brand);
  if (!promise) {
    promise = LOGO_LOADERS[brand]().then((mod) => {
      cache.set(brand, mod.default);
      pending.delete(brand);
      return mod.default;
    });
    pending.set(brand, promise);
  }
  return promise;
}

/** React hook: the brand's logo files, or undefined while they load. */
export function useLogoAssets(brand: BuiltinLogoBrand | undefined): LogoAssetSet | undefined {
  const [, setVersion] = useState(0);
  const assets = brand ? cache.get(brand) : undefined;

  useEffect(() => {
    if (!brand || cache.has(brand)) return;
    let active = true;
    loadLogoAssets(brand).then(
      () => {
        if (active) setVersion((v) => v + 1);
      },
      () => {
        /* Leave the accessible placeholder in place if the chunk fails to load. */
      },
    );
    return () => {
      active = false;
    };
  }, [brand]);

  return assets;
}
