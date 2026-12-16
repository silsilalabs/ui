import { ar } from './ar.js';
import { en, type BuiltinMessageKey } from './en.js';
import type {
  BrandPlaceholders,
  Direction,
  Locale,
  MessageCatalog,
  MessageParams,
  MessageValue,
  PluralForms,
} from './types.js';

export const defaultCatalog: Readonly<
  Record<Locale, Readonly<Record<BuiltinMessageKey, MessageValue>>>
> = {
  en,
  ar,
};

const pluralRulesCache = new Map<Locale, Intl.PluralRules>();

function getPluralRules(locale: Locale): Intl.PluralRules {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRulesCache.set(locale, rules);
  }
  return rules;
}

export function directionForLocale(locale: Locale): Direction {
  return locale === 'ar' ? 'rtl' : 'ltr';
}

function selectPluralTemplate(forms: PluralForms, locale: Locale, params?: MessageParams): string {
  const numericValue =
    typeof params?.count === 'number'
      ? params.count
      : typeof params?.min === 'number'
        ? params.min
        : typeof params?.max === 'number'
          ? params.max
          : 0;

  if (numericValue === 0 && forms.zero !== undefined) {
    return forms.zero;
  }

  const category = getPluralRules(locale).select(numericValue);
  return forms[category] ?? forms.other;
}

function interpolate(
  template: string,
  locale: Locale,
  brand: BrandPlaceholders,
  params?: MessageParams,
): string {
  const app = (locale === 'ar' ? brand.appAr : undefined) ?? brand.app ?? 'Silsila';
  const appFull = (locale === 'ar' ? brand.appFullAr : undefined) ?? brand.appFull ?? app;

  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (match, token: string) => {
    if (token === 'app') return app;
    if (token === 'appFull') return appFull;
    if (params && Object.prototype.hasOwnProperty.call(params, token)) {
      const value = params[token];
      return value !== undefined ? String(value) : match;
    }
    return match;
  });
}

export interface CreateMessagesOptions<
  TExtra extends MessageCatalog = Record<never, never>,
> extends BrandPlaceholders {
  readonly locale?: Locale;
  readonly overrides?: {
    readonly en?: Partial<Record<BuiltinMessageKey, MessageValue>> &
      Partial<Record<keyof TExtra, MessageValue>>;
    readonly ar?: Partial<Record<BuiltinMessageKey, MessageValue>> &
      Partial<Record<keyof TExtra, MessageValue>>;
  };
}

export interface Messages<TKeys extends string = BuiltinMessageKey> {
  readonly locale: Locale;
  readonly dir: Direction;
  readonly brand: BrandPlaceholders;
  t(key: TKeys | (string & {}), params?: MessageParams): string;
  has(key: string): boolean;
  keys(): readonly string[];
  getCatalog(locale?: Locale): Readonly<Record<string, MessageValue>>;
  extend<TMore extends MessageCatalog = Record<never, never>>(
    options: CreateMessagesOptions<TMore>,
  ): Messages<TKeys | Extract<keyof TMore, string>>;
}

export function createMessages<TExtra extends MessageCatalog = Record<never, never>>(
  options: CreateMessagesOptions<TExtra> = {},
): Messages<BuiltinMessageKey | Extract<keyof TExtra, string>> {
  const locale: Locale = options.locale ?? 'en';
  const brand: BrandPlaceholders = {
    ...(options.app !== undefined ? { app: options.app } : {}),
    ...(options.appFull !== undefined ? { appFull: options.appFull } : {}),
    ...(options.appAr !== undefined ? { appAr: options.appAr } : {}),
    ...(options.appFullAr !== undefined ? { appFullAr: options.appFullAr } : {}),
  };

  const catalogs: Record<Locale, Record<string, MessageValue>> = {
    en: { ...en, ...(options.overrides?.en as Record<string, MessageValue> | undefined) },
    ar: { ...ar, ...(options.overrides?.ar as Record<string, MessageValue> | undefined) },
  };

  const lookup = (key: string): MessageValue | undefined =>
    catalogs[locale][key] ?? catalogs.en[key];

  return {
    locale,
    dir: directionForLocale(locale),
    brand,
    t(key, params) {
      const entry = lookup(key);
      if (entry === undefined) return key;
      const template =
        typeof entry === 'string' ? entry : selectPluralTemplate(entry, locale, params);
      return interpolate(template, locale, brand, params);
    },
    has(key) {
      return lookup(key) !== undefined;
    },
    keys() {
      return Object.keys(catalogs.en);
    },
    getCatalog(targetLocale = locale) {
      return catalogs[targetLocale];
    },
    extend<TMore extends MessageCatalog = Record<never, never>>(
      next: CreateMessagesOptions<TMore>,
    ): Messages<BuiltinMessageKey | Extract<keyof TExtra, string> | Extract<keyof TMore, string>> {
      const mergedEn = {
        ...catalogs.en,
        ...(next.overrides?.en as Record<string, MessageValue> | undefined),
      };
      const mergedAr = {
        ...catalogs.ar,
        ...(next.overrides?.ar as Record<string, MessageValue> | undefined),
      };
      return createMessages({
        ...brand,
        ...next,
        locale: next.locale ?? locale,
        overrides: {
          en: mergedEn,
          ar: mergedAr,
        },
      }) as Messages<
        BuiltinMessageKey | Extract<keyof TExtra, string> | Extract<keyof TMore, string>
      >;
    },
  };
}
