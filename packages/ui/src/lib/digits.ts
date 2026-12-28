/**
 * Turns Arabic-Indic (٠-٩) and Eastern Arabic-Indic (۰-۹) digits into the Western
 * digits 0-9, leaving every other character as it is. Keyboards set to Arabic type
 * the first set, and Persian or Urdu keyboards the second.
 */
export function toWesternDigits(raw: string): string {
  return raw
    .replace(/[\u0660-\u0669]/g, (d) => String(d.charCodeAt(0) - 0x0660))
    .replace(/[\u06F0-\u06F9]/g, (d) => String(d.charCodeAt(0) - 0x06f0));
}
