import {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  type HTMLAttributes,
  type ReactNode,
} from 'react';
import {
  directionForLocale,
  type CreateMessagesOptions,
  type Direction,
  type Locale,
  type Messages,
} from '@silsilalabs/messages';
import type { BrandName, ContrastPreference, Density, ThemeMode } from '@silsilalabs/tokens';
import { I18nProvider } from 'react-aria-components';
import { cx } from '../lib/variants.js';
import type { CustomBrand } from './customBrand.js';
import { MessagesProvider } from './MessagesContext.js';

export type ThemePreference = ThemeMode | 'system';

export interface ThemeContextValue {
  readonly brand: BrandName;
  /** Name of the app's own brand, when `ThemeProvider` was given `customBrand`. */
  readonly customBrand?: string;
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode;
  readonly locale: Locale;
  readonly direction: Direction;
  readonly reducedMotion: boolean;
  /** Undefined when the provider leaves density to the page (comfortable by default). */
  readonly density?: Density | undefined;
  /** Undefined when the provider follows the OS (prefers-contrast). */
  readonly contrast?: ContrastPreference | undefined;
}

const defaultThemeContext: ThemeContextValue = {
  brand: 'neutral',
  theme: 'light',
  resolvedTheme: 'light',
  locale: 'en',
  direction: 'ltr',
  reducedMotion: false,
};

const ThemeContext = createContext<ThemeContextValue>(defaultThemeContext);

function readSystemDark(): boolean {
  if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
    return false;
  }
  return window.matchMedia('(prefers-color-scheme: dark)').matches;
}

export interface ThemeProviderProps extends Omit<HTMLAttributes<HTMLDivElement>, 'dir'> {
  /** Built-in brand for the accent colours. Defaults to `neutral`. */
  readonly brand?: BrandName;
  /**
   * The app's own brand from `defineBrand`. Takes the place of `brand` for
   * `data-brand`, and its CSS is added to the page.
   */
  readonly customBrand?: CustomBrand;
  /** `light`, `dark`, `black`, or `system` to follow the device setting. Defaults to `light`. */
  readonly theme?: ThemePreference;
  /** Language for built-in strings, dates and numbers. Defaults to `en`. */
  readonly locale?: Locale;
  /** Text direction. Defaults to `rtl` for Arabic and `ltr` otherwise. */
  readonly direction?: Direction;
  /** Sets data-reduced-motion, which turns off library animations even when the device allows motion. */
  readonly reducedMotion?: boolean;
  /**
   * Sets data-density. 'compact' tightens spacing, and shrinks controls to 36px
   * for mouse and trackpad users only. Leave unset to inherit (comfortable).
   */
  readonly density?: Density;
  /**
   * Sets data-contrast. 'more' forces stronger text, dividers and borders;
   * 'standard' ignores the OS setting. Leave unset to follow prefers-contrast.
   */
  readonly contrast?: ContrastPreference;
  /**
   * 'document' applies data-brand, data-theme, lang, and dir to document.documentElement.
   * 'scoped' applies them to a wrapper div — ideal for embedded previews and side-by-side comparisons.
   */
  readonly target?: 'document' | 'scoped';
  /** A ready `Messages` instance, or options such as `app` and `overrides` for the built-in strings. */
  readonly messages?: Messages | Omit<CreateMessagesOptions, 'locale'>;
  /** The app, or the part of it, to theme. */
  readonly children: ReactNode;
}

function isMessagesInstance(value: unknown): value is Messages {
  return (
    typeof value === 'object' && value !== null && 't' in value && typeof value.t === 'function'
  );
}

export function ThemeProvider({
  brand = 'neutral',
  customBrand,
  theme = 'light',
  locale = 'en',
  direction,
  reducedMotion = false,
  density,
  contrast,
  target = 'document',
  messages,
  className,
  children,
  ...rest
}: ThemeProviderProps) {
  const [systemDark, setSystemDark] = useState<boolean>(readSystemDark);

  useEffect(() => {
    if (
      theme !== 'system' ||
      typeof window === 'undefined' ||
      typeof window.matchMedia !== 'function'
    ) {
      return;
    }
    const mq = window.matchMedia('(prefers-color-scheme: dark)');
    setSystemDark(mq.matches);
    const onChange = (event: MediaQueryListEvent) => setSystemDark(event.matches);
    mq.addEventListener('change', onChange);
    return () => mq.removeEventListener('change', onChange);
  }, [theme]);

  const resolvedTheme: ThemeMode = theme === 'system' ? (systemDark ? 'dark' : 'light') : theme;
  const resolvedDirection: Direction = direction ?? directionForLocale(locale);

  useEffect(() => {
    if (target !== 'document' || typeof document === 'undefined') return;
    const root = document.documentElement;
    if (customBrand) {
      root.dataset.brand = customBrand.name;
    } else if (brand === 'neutral') {
      delete root.dataset.brand;
    } else {
      root.dataset.brand = brand;
    }
    root.dataset.theme = resolvedTheme;
    root.lang = locale;
    root.dir = resolvedDirection;
    if (reducedMotion) {
      root.dataset.reducedMotion = 'true';
    } else {
      delete root.dataset.reducedMotion;
    }
    if (density) {
      root.dataset.density = density;
    } else {
      delete root.dataset.density;
    }
    if (contrast) {
      root.dataset.contrast = contrast;
    } else {
      delete root.dataset.contrast;
    }
  }, [
    target,
    brand,
    customBrand,
    resolvedTheme,
    locale,
    resolvedDirection,
    reducedMotion,
    density,
    contrast,
  ]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      brand,
      ...(customBrand ? { customBrand: customBrand.name } : {}),
      theme,
      resolvedTheme,
      locale,
      direction: resolvedDirection,
      reducedMotion,
      density,
      contrast,
    }),
    [
      brand,
      customBrand,
      theme,
      resolvedTheme,
      locale,
      resolvedDirection,
      reducedMotion,
      density,
      contrast,
    ],
  );
  const customCss = customBrand ? customBrand.css : null;

  const ariaLocale = locale === 'ar' ? 'ar-AE' : 'en-AE';

  const messageContent = isMessagesInstance(messages) ? (
    <MessagesProvider messages={messages}>{children}</MessagesProvider>
  ) : (
    <MessagesProvider locale={locale} {...messages}>
      {children}
    </MessagesProvider>
  );

  const wrapped = (
    <ThemeContext.Provider value={contextValue}>
      {customCss !== null && (
        <style
          data-sl-brand={customBrand?.name}
          href={`sl-brand-${customBrand?.name}`}
          precedence="sl-brand"
        >
          {customCss}
        </style>
      )}
      <I18nProvider locale={ariaLocale}>{messageContent}</I18nProvider>
    </ThemeContext.Provider>
  );

  if (target === 'scoped') {
    return (
      <div
        className={cx('sl-theme-scope', className)}
        data-brand={customBrand ? customBrand.name : brand === 'neutral' ? undefined : brand}
        data-theme={resolvedTheme}
        data-reduced-motion={reducedMotion ? 'true' : undefined}
        data-density={density}
        data-contrast={contrast}
        lang={locale}
        dir={resolvedDirection}
        {...rest}
      >
        {wrapped}
      </div>
    );
  }

  return wrapped;
}

ThemeProvider.displayName = 'ThemeProvider';

export function useTheme(): ThemeContextValue {
  return useContext(ThemeContext);
}
