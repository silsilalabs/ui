import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));
const checkMode = process.argv.includes('--check');

const uiPkg = JSON.parse(readFileSync(resolve(root, 'packages/ui/package.json'), 'utf8'));

/** Derive every mirrored file directly from @silsilalabs/ui exports so nothing drifts */
const pairs = [
  [resolve(root, 'packages/tokens/dist/tokens.css'), resolve(root, 'packages/ui/dist/tokens.css')],
  [resolve(root, 'packages/tokens/tokens.json'), resolve(root, 'packages/ui/dist/tokens.json')],
];

for (const exportKey of Object.keys(uiPkg.exports)) {
  if (exportKey.startsWith('./logos/') && exportKey.endsWith('.svg')) {
    const filename = exportKey.slice('./logos/'.length);
    pairs.push([resolve(root, 'logos', filename), resolve(root, 'packages/ui/logos', filename)]);
  }
}

let stale = false;
for (const [src, dest] of pairs) {
  if (!existsSync(src)) {
    console.error(`Missing source asset: ${src}`);
    stale = true;
    continue;
  }
  const expected = readFileSync(src);
  if (checkMode) {
    if (!existsSync(dest) || !readFileSync(dest).equals(expected)) {
      console.error(`Mirrored UI asset is stale or missing: ${dest}. Run npm run generate.`);
      stale = true;
    }
  } else {
    mkdirSync(dirname(dest), { recursive: true });
    writeFileSync(dest, expected);
  }
}

if (stale) {
  process.exitCode = 1;
}
