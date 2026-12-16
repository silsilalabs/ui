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
import type { BrandName, ThemeMode } from '@silsilalabs/tokens';
import { I18nProvider } from 'react-aria-components';
import { cx } from '../lib/variants.js';
import { MessagesProvider } from './MessagesContext.js';

export type ThemePreference = ThemeMode | 'system';

export interface ThemeContextValue {
  readonly brand: BrandName;
  readonly theme: ThemePreference;
  readonly resolvedTheme: ThemeMode;
  readonly locale: Locale;
  readonly direction: Direction;
  readonly reducedMotion: boolean;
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
  readonly brand?: BrandName;
  readonly theme?: ThemePreference;
  readonly locale?: Locale;
  readonly direction?: Direction;
  readonly reducedMotion?: boolean;
  /**
   * 'document' applies data-brand, data-theme, lang, and dir to document.documentElement.
   * 'scoped' applies them to a wrapper div — ideal for embedded previews and side-by-side comparisons.
   */
  readonly target?: 'document' | 'scoped';
  readonly messages?: Messages | Omit<CreateMessagesOptions, 'locale'>;
  readonly children: ReactNode;
}

function isMessagesInstance(value: unknown): value is Messages {
  return (
    typeof value === 'object' && value !== null && 't' in value && typeof value.t === 'function'
  );
}

export function ThemeProvider({
  brand = 'neutral',
  theme = 'light',
  locale = 'en',
  direction,
  reducedMotion = false,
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
    if (brand === 'neutral') {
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
  }, [target, brand, resolvedTheme, locale, resolvedDirection, reducedMotion]);

  const contextValue = useMemo<ThemeContextValue>(
    () => ({
      brand,
      theme,
      resolvedTheme,
      locale,
      direction: resolvedDirection,
      reducedMotion,
    }),
    [brand, theme, resolvedTheme, locale, resolvedDirection, reducedMotion],
  );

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
      <I18nProvider locale={ariaLocale}>{messageContent}</I18nProvider>
    </ThemeContext.Provider>
  );

  if (target === 'scoped') {
    return (
      <div
        className={cx('sl-theme-scope', className)}
        data-brand={brand === 'neutral' ? undefined : brand}
        data-theme={resolvedTheme}
        data-reduced-motion={reducedMotion ? 'true' : undefined}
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
