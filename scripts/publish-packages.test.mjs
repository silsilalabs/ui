import assert from 'node:assert/strict';
import { test } from 'node:test';
import { compareVersions, planRelease, prereleaseTag } from './publish-packages.mjs';

test('compareVersions orders releases and prereleases', () => {
  assert.equal(compareVersions('1.0.0-beta.2', '1.0.0-beta.1'), 1);
  assert.equal(compareVersions('1.0.0-beta.10', '1.0.0-beta.9'), 1);
  assert.equal(compareVersions('1.0.0', '1.0.0-beta.9'), 1);
  assert.equal(compareVersions('1.0.0-beta.1', '1.0.0'), -1);
  assert.equal(compareVersions('1.0.0-beta.1', '1.0.0-beta.1'), 0);
  assert.equal(compareVersions('1.0.0-beta', '1.0.0-beta.0'), -1);
  assert.equal(compareVersions('1.0.0-alpha.3', '1.0.0-beta.0'), -1);
  assert.equal(compareVersions('1.2.0', '1.10.0'), -1);
  assert.equal(compareVersions('2.0.0', '1.99.99'), 1);
});

test('prereleaseTag reads the prerelease identifier', () => {
  assert.equal(prereleaseTag('1.0.0-beta.2'), 'beta');
  assert.equal(prereleaseTag('1.0.0-rc.0'), 'rc');
  assert.equal(prereleaseTag('1.0.0-0'), 'next');
  assert.equal(prereleaseTag('1.0.0'), undefined);
});

test('planRelease publishes new versions to latest', () => {
  assert.deepEqual(
    planRelease({ version: '1.0.0-beta.2', published: false, latest: '1.0.0-beta.1' }),
    ['publish', 'tag:beta'],
  );
  assert.deepEqual(planRelease({ version: '1.0.0', published: false, latest: '1.0.0-beta.2' }), [
    'publish',
  ]);
});

test('planRelease moves latest forward for versions published by hand', () => {
  assert.deepEqual(
    planRelease({ version: '1.0.0-beta.2', published: true, latest: '1.0.0-beta.0' }),
    ['move-latest', 'tag:beta'],
  );
});

test('planRelease never moves latest backwards', () => {
  assert.deepEqual(
    planRelease({ version: '1.0.0-beta.2', published: true, latest: '1.0.0-beta.2' }),
    ['tag:beta'],
  );
  assert.deepEqual(
    planRelease({ version: '1.0.0-beta.1', published: true, latest: '1.0.0-beta.2' }),
    ['tag:beta'],
  );
  assert.deepEqual(planRelease({ version: '1.0.0', published: true, latest: '1.0.0' }), []);
});
