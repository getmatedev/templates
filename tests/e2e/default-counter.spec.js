import { test, expect } from '@playwright/test';
import { cp, mkdtemp, rm } from 'node:fs/promises';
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

test('default template counter increments', async ({ page }) => {
  const workspace = await mkdtemp(path.join(tmpdir(), 'mate-template-default-'));
  const projectDir = path.join(workspace, 'default-app');
  const templateDir = path.resolve(process.cwd(), 'templates/default');
  const mateVersion = process.env.MATE_VERSION ?? '0.8.0';
  const port = await getAvailablePort();
  const previewUrl = `http://localhost:${port}`;

  let preview;
  try {
    await cp(templateDir, projectDir, {
      recursive: true,
      filter: (source) => !['node_modules', 'dist', '.DS_Store'].includes(path.basename(source)),
    });
    await run('bun', ['install'], projectDir);
    await run('bun', ['add', '-d', '--exact', `@getmate/mate@${mateVersion}`], projectDir);
    await run('bun', ['pm', 'trust', '@getmate/mate', '@getmate/compiler'], projectDir);
    await run('bun', ['run', 'build'], projectDir);
    preview = spawn('bun', ['run', 'preview', '--port', String(port), '--strictPort'], {
      cwd: projectDir,
      stdio: 'inherit',
    });
    await waitForServer(previewUrl);
    await page.goto(previewUrl, { waitUntil: 'networkidle' });
    await expect(page.getByText('Clicks: 0')).toBeVisible();
    await page.getByRole('button', { name: 'Increment' }).click();
    await expect(page.getByText('Clicks: 1')).toBeVisible();
  } finally {
    preview?.kill('SIGTERM');
    await rm(workspace, { recursive: true, force: true });
  }
});
