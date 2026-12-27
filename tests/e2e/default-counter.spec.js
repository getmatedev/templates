import { test, expect } from '@playwright/test';
import { cp, mkdtemp, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import path from 'node:path';
import { spawn } from 'node:child_process';
import net from 'node:net';

function run(command, args, cwd) {
  return new Promise((resolve, reject) => {
    const child = spawn(command, args, { cwd, stdio: 'inherit' });
    child.on('exit', (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(`Command failed: ${command} ${args.join(' ')} (exit ${code ?? 'unknown'})`));
    });
    child.on('error', reject);
  });
}

async function waitForServer(url, timeoutMs = 15000) {
  const start = Date.now();

  while (Date.now() - start < timeoutMs) {
    try {
      const response = await fetch(url);
      if (response.ok) {
        return;
      }
    } catch {
      // Retry until timeout.
    }

    await new Promise((resolve) => setTimeout(resolve, 250));
  }

  throw new Error(`Timed out waiting for server: ${url}`);
}

async function getAvailablePort() {
  return new Promise((resolve, reject) => {
    const server = net.createServer();
    server.listen(0, '127.0.0.1', () => {
      const address = server.address();
      if (!address || typeof address === 'string') {
        reject(new Error('Failed to allocate port'));
        return;
      }

      const { port } = address;
      server.close((error) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(port);
      });
    });
    server.on('error', reject);
  });
}

test('default template counter increments with nested markup', async ({ page }) => {
  const workspace = await mkdtemp(path.join(tmpdir(), 'mate-template-default-'));
  const projectDir = path.join(workspace, 'default-app');
  const templateDir = path.resolve(process.cwd(), 'templates/default');
  const templateManifest = JSON.parse(await readFile(path.join(templateDir, 'template.json'), 'utf8'));
  const mateVersion = process.env.MATE_VERSION || templateManifest.testedMateVersion;
  const port = await getAvailablePort();
  const previewUrl = `http://localhost:${port}`;

  let preview;
  try {
    await cp(templateDir, projectDir, {
      recursive: true,
      filter: (source) => !['node_modules', 'dist', '.DS_Store'].includes(path.basename(source)),
    });
    if (process.env.MATE_CANDIDATE_MANIFEST) {
      const candidates = JSON.parse(await readFile(process.env.MATE_CANDIDATE_MANIFEST, 'utf8'));
      const packagePath = path.join(projectDir, 'package.json');
      const metadata = JSON.parse(await readFile(packagePath, 'utf8'));
      metadata.devDependencies = { ...metadata.devDependencies, ...candidates };
      metadata.overrides = { ...metadata.overrides, ...candidates };
      await writeFile(packagePath, `${JSON.stringify(metadata, null, 2)}\n`);
      await run('bun', ['install'], projectDir);
    } else {
      await run('bun', ['install'], projectDir);
      await run('bun', ['add', '-d', '--exact', `@getmate/mate@${mateVersion}`], projectDir);
    }
    await run('bun', ['pm', 'trust', '@getmate/mate', '@getmate/compiler'], projectDir);
    const counterPath = path.join(projectDir, 'src/counter.mate');
    const counter = await readFile(counterPath, 'utf8');
    expect(counter).toContain('<p>Clicks: {count}</p>');
    await writeFile(counterPath, counter.replace('<p>Clicks: {count}</p>', '<p class="counter-value">Clicks: <strong>{count}</strong></p>'));
    await run('bun', ['run', 'build'], projectDir);
    preview = spawn('bun', ['run', 'preview', '--port', String(port), '--strictPort'], {
      cwd: projectDir,
      stdio: 'inherit',
    });
    await waitForServer(previewUrl);
    await page.goto(previewUrl, { waitUntil: 'networkidle' });
    await expect(page.getByText('Clicks: 0')).toBeVisible();
    await expect(page.locator('.counter-value strong')).toHaveText('0');
    await page.getByRole('button', { name: 'Increment' }).click();
    await expect(page.getByText('Clicks: 1')).toBeVisible();
    await expect(page.locator('.counter-value strong')).toHaveText('1');
  } finally {
    preview?.kill('SIGTERM');
    await rm(workspace, { recursive: true, force: true });
  }
});
