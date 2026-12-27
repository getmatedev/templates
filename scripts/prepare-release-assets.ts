import { mkdir, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import { spawnSync } from 'node:child_process';
import path from 'node:path';
import { assertMateCompatibility } from './mate-compatibility';

type TemplateManifest = {
  name: string;
  version: string;
  mateVersionRange: string;
  testedMateVersion: string;
};

type ManifestEntry = {
  template: string;
  version: string;
  file: string;
  sha256: string;
  mateVersionRange: string;
  testedMateVersion: string;
  revision: string;
};

const workspaceRoot = process.cwd();
const templatesRoot = path.join(workspaceRoot, 'templates');
const publishRoot = path.join(workspaceRoot, '.release-assets', 'publish');

function git(args: string[]): string {
  const result = spawnSync('git', args, { cwd: workspaceRoot, encoding: 'utf8' });
  if (result.status !== 0) throw new Error(result.stderr || 'Cannot read committed template source');
  return result.stdout.trim();
}

async function fileSha256(filePath: string) {
  const content = await readFile(filePath);
  return createHash('sha256').update(content).digest('hex');
}

async function packageTemplate(templateDirName: string): Promise<ManifestEntry> {
  const templateDir = path.join(templatesRoot, templateDirName);
  const templateManifest = JSON.parse(
    await readFile(path.join(templateDir, 'template.json'), 'utf8')
  ) as TemplateManifest;

  if (templateManifest.name !== templateDirName || !/^[a-z0-9-]+$/.test(templateDirName)) {
    throw new Error('Template name must match its directory');
  }
  if (!/^[0-9]+\.[0-9]+\.[0-9]+(?:-[a-z0-9.-]+)?$/.test(templateManifest.version)) {
    throw new Error('Invalid template version');
  }
  assertMateCompatibility(templateManifest.testedMateVersion, templateManifest.mateVersionRange);
  git(['ls-files', '--error-unmatch', `templates/${templateDirName}/template.json`, `templates/${templateDirName}/LICENSE`]);

  const artifactFile = `template-${templateManifest.name}-v${templateManifest.version}.tar.gz`;
  const artifactPath = path.join(publishRoot, artifactFile);

  git(['archive', '--format=tar.gz', `--prefix=${templateDirName}/`, `--output=${artifactPath}`, `HEAD:templates/${templateDirName}`]);

  const sha256 = await fileSha256(artifactPath);
  await writeFile(path.join(publishRoot, `${artifactFile}.sha256`), `${sha256}  ${artifactFile}\n`, 'utf8');

  return {
    template: templateManifest.name,
    version: templateManifest.version,
    file: artifactFile,
    sha256,
    mateVersionRange: templateManifest.mateVersionRange,
    testedMateVersion: templateManifest.testedMateVersion,
    revision: git(['rev-parse', 'HEAD']),
  };
}

async function main() {
  if (git(['status', '--porcelain', '--', 'templates'])) {
    throw new Error('Commit template changes before publishing their artifacts');
  }
  await rm(publishRoot, { recursive: true, force: true });
  await mkdir(publishRoot, { recursive: true });
  const entries = await readdir(templatesRoot, { withFileTypes: true });
  const templateDirs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name).sort();
  if (templateDirs.length === 0) throw new Error('No templates found');

  const templates: ManifestEntry[] = [];
  for (const templateDirName of templateDirs) {
    templates.push(await packageTemplate(templateDirName));
  }

  const manifest = {
    generatedAt: new Date().toISOString(),
    templates,
  };

  await writeFile(path.join(publishRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
  process.stdout.write(`Prepared ${templates.length} template artifact(s).\n`);
}

await main();
