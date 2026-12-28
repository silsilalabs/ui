// Fails when an exported component has no usage page, or a usage page is missing one of
// the standard sections.
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url));
const usage = resolve(here, '..', 'stories', 'usage');
const catalog = JSON.parse(readFileSync(join(usage, 'props.generated.json'), 'utf8'));

const SECTIONS = ['## Props', '## Examples', '## Accessibility', '## Arabic and right-to-left'];

function mdxFiles(dir) {
  return readdirSync(dir).flatMap((name) => {
    const path = join(dir, name);
    if (statSync(path).isDirectory()) return mdxFiles(path);
    return name.endsWith('.mdx') ? [path] : [];
  });
}

/** Storybook's id for a docs page title, e.g. "Usage/Data display/Table" -> "usage-data-display-table". */
function idOf(title) {
  return title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const documented = new Map();
const problems = [];
const pageIds = new Set();
const pages = [];
for (const file of mdxFiles(usage)) {
  const text = readFileSync(file, 'utf8');
  const rel = relative(usage, file);
  const title = text.match(/<Meta\s+title="([^"]+)"/)?.[1];
  if (!title) problems.push(`${rel}: no <Meta title="...">`);
  else pageIds.add(idOf(title));
  pages.push({ rel, text, file });
  // In MDX prose, a bare { starts a JavaScript expression: "{count} new" breaks the page
  // at runtime. Write \{ or put the text in backticks.
  let fenced = false;
  text.split('\n').forEach((line, index) => {
    if (line.trim().startsWith('```')) fenced = !fenced;
    if (fenced || /^\s*(import |<)/.test(line)) return;
    const prose = line.replace(/`[^`]*`/g, '');
    if (/(^|[^\\])[{}]/.test(prose)) {
      problems.push(`${rel}:${index + 1}: unescaped { or } in text (write \\{ or use backticks)`);
    }
  });
  if (rel === 'Overview.mdx') continue;
  // Every <Canvas of={X.Story} /> must point at a story that exists.
  const imports = new Map(
    [...text.matchAll(/import \* as (\w+) from '([^']+)'/g)].map((m) => [m[1], m[2]]),
  );
  for (const m of text.matchAll(/<Canvas\s+of=\{(\w+)\.(\w+)\}/g)) {
    const from = imports.get(m[1]);
    if (!from) {
      problems.push(`${rel}: <Canvas of={${m[1]}.${m[2]}}> has no matching import`);
      continue;
    }
    const target = resolve(dirname(file), from.endsWith('.tsx') ? from : `${from}.tsx`);
    let source = '';
    try {
      source = readFileSync(target, 'utf8');
    } catch {
      problems.push(`${rel}: cannot read ${from}`);
      continue;
    }
    if (!new RegExp(`^export const ${m[2]}\\b`, 'm').test(source)) {
      problems.push(`${rel}: ${from} has no story "${m[2]}"`);
    }
  }
  for (const match of text.matchAll(/<PropsTable\s+of="([A-Za-z0-9]+)"/g)) {
    const name = match[1];
    if (!catalog[name])
      problems.push(`${rel}: <PropsTable of="${name}"> is not an exported component`);
    documented.set(name, rel);
  }
  for (const section of SECTIONS) {
    if (!text.split('\n').some((line) => line.trim() === section)) {
      problems.push(`${rel}: missing "${section}"`);
    }
  }
}

// Links between usage pages must point at pages that exist.
for (const { rel, text } of pages) {
  for (const m of text.matchAll(/\?path=\/docs\/(usage-[a-z0-9-]+)--docs/g)) {
    if (!pageIds.has(m[1])) problems.push(`${rel}: link to missing page ${m[1]}`);
  }
}

for (const name of Object.keys(catalog)) {
  if (!documented.has(name))
    problems.push(`${name} has no usage page (no <PropsTable of="${name}" />)`);
}

if (problems.length > 0) {
  console.error(`Usage docs incomplete:\n- ${problems.join('\n- ')}`);
  process.exit(1);
}
console.log(`Usage docs cover all ${documented.size} components.`);
