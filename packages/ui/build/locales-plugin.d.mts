export interface SilsilaLocalesOptions {
  /** Language codes to keep, for example `['en', 'ar']` (the default). en-US is always kept. */
  readonly languages?: readonly string[];
}

/** Vite or Rollup plugin that drops react-aria's strings for locales an app does not ship. */
export declare function silsilaLocales(options?: SilsilaLocalesOptions): {
  name: string;
  enforce: 'pre';
  transform(code: string, id: string): { code: string; map: null } | null;
};

/** Remove a strings table's imports and entries for other languages. Returns null when `code` is not one. */
export declare function trimLocaleTable(code: string, languages: readonly string[]): string | null;

export default silsilaLocales;
