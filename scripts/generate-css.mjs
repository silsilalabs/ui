import { readFileSync, writeFileSync } from 'node:fs';

const source = new URL('../tokens.json', import.meta.url);
const output = new URL('../tokens.css', import.meta.url);
const { shared, modes, brands } = JSON.parse(readFileSync(source, 'utf8'));
const rule = (selector, values) => `${selector} {\n${Object.entries(values)
  .filter(([, value]) => !value.endsWith('dp')) // dp is Android-only
  .map(([key, value]) => `  --sl-${key}: ${value};`).join('\n')}\n}`;
const neutral = {
  primary: 'var(--sl-text)', 'on-primary': 'var(--sl-canvas)',
  secondary: 'var(--sl-surface)', 'on-secondary': 'var(--sl-text)',
  'icon-bg': 'var(--sl-text)',
};
const parts = [
  '/* Generated from tokens.json. Run npm run generate after changes. */',
  rule(':root', { ...shared, ...modes.light, ...neutral }),
  rule('[data-theme="dark"]', modes.dark),
];
for (const [name, palette] of Object.entries(brands)) {
  const selector = `[data-brand="${name}"]`;
  parts.push(rule(selector, palette.light), rule(`${selector}[data-theme="dark"]`, palette.dark));
}
const css = parts.join('\n\n') + '\n';
if (process.argv.includes('--check')) {
  if (readFileSync(output, 'utf8') !== css) {
    console.error('tokens.css is stale. Run npm run generate.');
    process.exitCode = 1;
  }
} else {
  writeFileSync(output, css);
}
