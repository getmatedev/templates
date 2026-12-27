import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { assertMateCompatibility } from './mate-compatibility';

test('the canonical starter explicitly supports its recorded tested version', () => {
  const manifest = JSON.parse(readFileSync(new URL('../templates/default/template.json', import.meta.url), 'utf8'));
  assert.equal(typeof manifest.testedMateVersion, 'string');
  assert.doesNotThrow(() => assertMateCompatibility(manifest.testedMateVersion, manifest.mateVersionRange));
});

test('compatibility rejects unsupported releases and non-version selectors', () => {
  const range = '>=0.9.0-beta.2 <1.0.0';
  for (const version of ['0.8.0', '0.9.0-beta.1', '1.0.0', 'beta', 'latest', '']) {
    assert.throws(() => assertMateCompatibility(version, range), /does not satisfy/);
  }
});

test('compatibility accepts subsequent beta and stable versions within the declared range', () => {
  for (const version of ['0.9.0-beta.2', '0.9.0-beta.3', '0.9.0', '0.9.1']) {
    assert.doesNotThrow(() => assertMateCompatibility(version, '>=0.9.0-beta.2 <1.0.0'));
  }
  assert.throws(() => assertMateCompatibility('0.9.0-beta.2', 'invalid range'), /does not satisfy/);
});
