import { mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createHash } from 'node:crypto';
import path from 'node:path';

type TemplateManifest = {
  name: string;
  version: string;
  mateVersionRange: string;
};

type ManifestEntry = {
  template: string;
  version: string;
  file: string;
  sha256: string;
  mateVersionRange: string;
};

const workspaceRoot = process.cwd();
const templatesRoot = path.join(workspaceRoot, 'templates');
const publishRoot = path.join(workspaceRoot, '.release-assets', 'publish');

async function fileSha256(filePath: string) {
  const content = await readFile(filePath);
  return createHash('sha256').update(content).digest('hex');
}

async function packageTemplate(templateDirName: string): Promise<ManifestEntry> {
  const templateDir = path.join(templatesRoot, templateDirName);
  const templateManifest = JSON.parse(
    await readFile(path.join(templateDir, 'template.json'), 'utf8')
  ) as TemplateManifest;

  const artifactFile = `template-${templateManifest.name}-v${templateManifest.version}.tar.gz`;
  const artifactPath = path.join(publishRoot, artifactFile);

  await Bun.$`tar -czf ${artifactPath} -C ${templatesRoot} ${templateDirName}`;

  const sha256 = await fileSha256(artifactPath);
  await writeFile(path.join(publishRoot, `${artifactFile}.sha256`), `${sha256}  ${artifactFile}\n`, 'utf8');

  return {
    template: templateManifest.name,
    version: templateManifest.version,
    file: artifactFile,
    sha256,
    mateVersionRange: templateManifest.mateVersionRange,
  };
}

async function main() {
  await mkdir(publishRoot, { recursive: true });
  const entries = await readdir(templatesRoot, { withFileTypes: true });
  const templateDirs = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);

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
