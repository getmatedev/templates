import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { createHash } from 'node:crypto';

const script = path.resolve(import.meta.dir, 'prepare-release-assets.ts');

test('release archives contain committed starter files, exclude local installs, and match the manifest', () => {
  const root = mkdtempSync(path.join(tmpdir(), 'mate-template-release-'));
  const env = {
    ...process.env,
    GIT_AUTHOR_NAME: 'Template Fixture', GIT_AUTHOR_EMAIL: 'fixture@example.test',
    GIT_COMMITTER_NAME: 'Template Fixture', GIT_COMMITTER_EMAIL: 'fixture@example.test',
  };
  function run(command: string, args: string[]) {
    const result = spawnSync(command, args, { cwd: root, env, encoding: 'utf8' });
    assert.equal(result.status, 0, result.stderr);
    return result.stdout;
  }
  try {
    mkdirSync(path.join(root, 'templates/default'), { recursive: true });
    writeFileSync(path.join(root, '.gitignore'), 'node_modules/\ndist/\n.release-assets/\n');
    writeFileSync(path.join(root, 'templates/default/LICENSE'), 'MIT fixture license');
    writeFileSync(path.join(root, 'templates/default/template.json'), JSON.stringify({
      name: 'default', version: '0.1.0', mateVersionRange: '>=0.8.0 <1.0.0', testedMateVersion: '0.8.0',
    }));
    run('git', ['init']);
    run('git', ['add', '.']);
    run('git', ['commit', '-m', 'test: create template fixture']);
    for (const directory of ['node_modules', 'dist']) {
      mkdirSync(path.join(root, 'templates/default', directory));
      writeFileSync(path.join(root, 'templates/default', directory, 'local.txt'), 'local-only');
    }
    run(process.execPath, [script]);
    const published = path.join(root, '.release-assets/publish');
    const manifest = JSON.parse(readFileSync(path.join(published, 'manifest.json'), 'utf8'));
    const entry = manifest.templates[0];
    const archive = path.join(published, entry.file);
    const files = run('tar', ['-tzf', archive]);
    assert.ok(files.includes('default/LICENSE'));
    assert.ok(files.includes('default/template.json'));
    assert.equal(files.includes('node_modules'), false);
    assert.equal(files.includes('dist/'), false);
    assert.equal(entry.sha256, createHash('sha256').update(readFileSync(archive)).digest('hex'));
    assert.match(entry.revision, /^[a-f0-9]{40}$/);
    assert.equal(entry.testedMateVersion, '0.8.0');
    assert.ok(readFileSync(`${archive}.sha256`, 'utf8').startsWith(`${entry.sha256}  ${entry.file}`));

    writeFileSync(path.join(root, 'templates/default/LICENSE'), 'uncommitted change');
    const rejected = spawnSync(process.execPath, [script], { cwd: root, env, encoding: 'utf8' });
    assert.notEqual(rejected.status, 0);
    assert.match(rejected.stderr, /Commit template changes/);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
