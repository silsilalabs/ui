/**
 * Build plugin (Vite or Rollup) that drops react-aria's translated strings for
 * locales an app does not ship. react-aria, react-stately and
 * react-aria-components bundle strings for 34 locales; Silsila apps use English
 * and Arabic. Keeping only those cuts roughly 100 kB from an app's JavaScript.
 *
 * ```js
 * // vite.config.js
 * import { silsilaLocales } from '@silsilalabs/ui/vite-plugin';
 * export default { plugins: [react(), silsilaLocales()] };
 * ```
 *
 * react-aria falls back to en-US for any locale that is missing, so en-US is
 * always kept.
 */

const PACKAGES =
  /[\\/]node_modules[\\/](?:react-aria|react-stately|react-aria-components|@react-aria[\\/][^\\/]+|@react-stately[\\/][^\\/]+)[\\/]/;
const STRINGS_FILE = /[\\/]intlStrings\.m?js$/;
const IMPORT_LINE =
  /^import\s+(\S+)\s+from\s+["'][^"']*[\\/]([a-z]{2,3}(?:-[A-Za-z0-9]+)*)\.m?js["'];?\s*$/;
const ENTRY_LINE = /^\s*["']([a-z]{2,3}(?:-[A-Za-z0-9]+)*)["']\s*:\s*([\w$]+)\s*,?\s*$/;

/**
 * Remove imports and entries for locales whose language is not in `languages`.
 * Exported for tests. Returns null when the file is not a strings table.
 *
 * @param {string} code
 * @param {readonly string[]} languages
 * @returns {string | null}
 */
export function trimLocaleTable(code, languages) {
  const keep = (locale) => locale === 'en-US' || languages.includes(locale.split('-')[0]);
  const lines = code.split('\n');
  let changed = false;
  let sawTable = false;
  const dropped = new Set();
  const out = [];
  for (const line of lines) {
    const imp = line.match(IMPORT_LINE);
    if (imp) {
      sawTable = true;
      if (!keep(imp[2])) {
        dropped.add(imp[1]);
        changed = true;
        continue;
      }
    }
    out.push(line);
  }
  if (!sawTable) return null;
  const result = [];
  for (const line of out) {
    const entry = line.match(ENTRY_LINE);
    if (entry && dropped.has(entry[2])) continue;
    result.push(line);
  }
  // A dropped last entry can leave a trailing comma before "}", which is valid JS.
  return changed ? result.join('\n') : code;
}

/**
 * @param {{ languages?: readonly string[] }} [options]
 *   Language codes to keep (default `['en', 'ar']`). en-US is always kept.
 */
export function silsilaLocales(options = {}) {
  const languages = options.languages ?? ['en', 'ar'];
  return {
    name: 'silsila-locales',
    enforce: 'pre',
    transform(code, id) {
      const path = id.split('?')[0];
      if (!PACKAGES.test(path) || !STRINGS_FILE.test(path)) return null;
      const trimmed = trimLocaleTable(code, languages);
      return trimmed === null || trimmed === code ? null : { code: trimmed, map: null };
    },
  };
}

export default silsilaLocales;
