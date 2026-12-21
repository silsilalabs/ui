#!/usr/bin/env node
// Publishes the workspace packages whose current version is not on npm yet and
// points the npm "latest" dist-tag at that version.
//
// Changesets refuses custom dist-tags in prerelease mode, so `changeset publish`
// would only ever move the "beta" tag. This script replaces it in CI:
//   - unpublished version  -> `npm publish --tag latest` (provenance comes from
//     publishConfig; auth comes from npm OIDC Trusted Publishing)
//   - already published    -> move "latest" to it with `npm dist-tag add` if
//     "latest" points at an older version (needs "Allow npm dist-tag" on the
//     package's trusted publisher; failures only warn)
//   - prerelease versions also get their prerelease tag (e.g. "beta")
//   - a git tag `<name>@<version>` is created locally for each package
//
// Usage: node scripts/publish-packages.mjs [--dry-run]

import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = resolve(fileURLToPath(new URL('..', import.meta.url)));

// Dependency order: ui depends on tokens and messages.
export const PACKAGES = ['tokens', 'messages', 'ui'];

/** Compare two semver strings, prerelease-aware. Returns -1, 0 or 1. */
export function compareVersions(a, b) {
  const parse = (v) => {
    const [main, pre] = v.split('+')[0].split(/-(.*)/s);
    return { nums: main.split('.').map(Number), pre: pre ? pre.split('.') : [] };
  };
  const x = parse(a);
  const y = parse(b);
  for (let i = 0; i < 3; i++) {
    if (x.nums[i] !== y.nums[i]) return x.nums[i] > y.nums[i] ? 1 : -1;
  }
  if (!x.pre.length || !y.pre.length) {
    if (x.pre.length === y.pre.length) return 0;
    return x.pre.length ? -1 : 1; // a prerelease sorts before its release
  }
  for (let i = 0; i < Math.max(x.pre.length, y.pre.length); i++) {
    const p = x.pre[i];
    const q = y.pre[i];
    if (p === undefined) return -1;
    if (q === undefined) return 1;
    if (p === q) continue;
    const pn = /^\d+$/.test(p);
    const qn = /^\d+$/.test(q);
    if (pn && qn) return Number(p) > Number(q) ? 1 : -1;
    if (pn !== qn) return pn ? -1 : 1;
    return p > q ? 1 : -1;
  }
  return 0;
}

/** The prerelease dist-tag for a version, e.g. "beta" for 1.0.0-beta.2. */
export function prereleaseTag(version) {
  const pre = version.split('+')[0].split(/-(.*)/s)[1];
  if (!pre) return undefined;
  const id = pre.split('.')[0];
  return /^\d+$/.test(id) ? 'next' : id;
}

/** Decide what to do for one package given its local version and npm state. */
export function planRelease({ version, published, latest }) {
  const actions = [];
  if (!published) actions.push('publish');
  else if (!latest || compareVersions(version, latest) > 0) actions.push('move-latest');
  const pre = prereleaseTag(version);
  if (pre && pre !== 'latest') actions.push(`tag:${pre}`);
  return actions;
}

function run(cmd, args, { dryRun = false, allowFail = false } = {}) {
  const line = `${cmd} ${args.join(' ')}`;
  if (dryRun) {
    console.log(`[dry-run] ${line}`);
    return '';
  }
  console.log(`$ ${line}`);
  try {
    return execFileSync(cmd, args, {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'inherit'],
    });
  } catch (error) {
    if (allowFail) return null;
    throw error;
  }
}

function npmView(spec, field) {
  try {
    const out = execFileSync('npm', ['view', spec, field, '--json'], {
      cwd: root,
      encoding: 'utf8',
      stdio: ['ignore', 'pipe', 'ignore'],
    }).trim();
    return out ? JSON.parse(out) : undefined;
  } catch {
    return undefined; // E404: package or version not on the registry
  }
}

function gitTagExists(tag) {
  try {
    execFileSync('git', ['rev-parse', '-q', '--verify', `refs/tags/${tag}`], {
      cwd: root,
      stdio: 'ignore',
    });
    return true;
  } catch {
    return false;
  }
}

function warn(message) {
  console.log(process.env.GITHUB_ACTIONS ? `::warning::${message}` : `warning: ${message}`);
}

function main() {
  const dryRun = process.argv.includes('--dry-run');
  for (const dir of PACKAGES) {
    const {
      name,
      version,
      private: isPrivate,
    } = JSON.parse(readFileSync(resolve(root, 'packages', dir, 'package.json'), 'utf8'));
    if (isPrivate) continue;
    const published = npmView(`${name}@${version}`, 'version') !== undefined;
    const latest = npmView(name, 'dist-tags.latest');
    const actions = planRelease({ version, published, latest });
    console.log(
      `\n${name}@${version}: published=${published} latest=${latest ?? '-'} -> ${actions.join(', ') || 'nothing'}`,
    );

    for (const action of actions) {
      if (action === 'publish') {
        run('npm', ['publish', `--workspace=${name}`, '--tag', 'latest'], { dryRun });
      } else if (action === 'move-latest') {
        const ok = run('npm', ['dist-tag', 'add', `${name}@${version}`, 'latest'], {
          dryRun,
          allowFail: true,
        });
        if (ok === null) {
          warn(
            `Could not move "latest" for ${name} to ${version}. Enable "Allow npm dist-tag" on the package's ` +
              `trusted publisher at npmjs.com, or run: npm dist-tag add ${name}@${version} latest`,
          );
        }
      } else if (action.startsWith('tag:')) {
        const tag = action.slice(4);
        const current = npmView(name, `dist-tags.${tag}`);
        if (current === version) continue;
        const ok = run('npm', ['dist-tag', 'add', `${name}@${version}`, tag], {
          dryRun,
          allowFail: true,
        });
        if (ok === null)
          warn(`Could not set the "${tag}" dist-tag for ${name}@${version} (not required).`);
      }
    }

    const gitTag = `${name}@${version}`;
    if (!gitTagExists(gitTag)) run('git', ['tag', gitTag], { dryRun });
  }
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main();
}
