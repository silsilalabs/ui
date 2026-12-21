// Every React component @silsilalabs/ui exports must appear (as JSX) in at
// least one showcase story, so new components cannot ship without a page.
// Brand, theme (light/dark/black) and RTL coverage comes from the showcase
// toolbar globals, which the a11y and visual suites walk for every story.
import assert from 'node:assert/strict';
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { join, resolve } from 'node:path';
import { test } from 'node:test';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

/** Exports that are not standalone components, or are shown under another name. */
const NOT_RENDERED = new Map([['Navbar', 'alias of Sidebar']]);

export function componentExports(indexSource) {
  const names = new Set();
  for (const match of indexSource.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const raw of match[1].split(',')) {
      const part = raw.trim();
      if (!part || part.startsWith('type ')) continue;
      const name = part
        .split(/\s+as\s+/)
        .pop()
        .trim();
      if (/^[A-Z][A-Za-z0-9]*$/.test(name)) names.add(name);
    }
  }
  return [...names].sort();
}

function storySources(dir) {
  return readdirSync(dir).flatMap((entry) => {
    const path = join(dir, entry);
    if (statSync(path).isDirectory()) return storySources(path);
    return entry.endsWith('.stories.tsx') ? [readFileSync(path, 'utf8')] : [];
  });
}

test('every exported component has a showcase story', () => {
  const index = readFileSync(resolve(root, 'packages/ui/src/index.ts'), 'utf8');
  const stories = storySources(resolve(root, 'apps/showcase/stories')).join('\n');
  const components = componentExports(index);
  assert.ok(components.length > 50, 'expected to find the component exports');
  const missing = components.filter(
    (name) => !NOT_RENDERED.has(name) && !new RegExp(`<${name}[\\s>/]`).test(stories),
  );
  assert.deepEqual(missing, [], `components without a showcase story: ${missing.join(', ')}`);
});

test('the allowlist only names real exports', () => {
  const index = readFileSync(resolve(root, 'packages/ui/src/index.ts'), 'utf8');
  const components = componentExports(index);
  for (const name of NOT_RENDERED.keys()) assert.ok(components.includes(name), name);
});
