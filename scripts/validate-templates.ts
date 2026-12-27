import { access, readdir, readFile } from 'node:fs/promises';
import path from 'node:path';
import { assertMateCompatibility } from './mate-compatibility';

type TemplateManifest = {
  name: string;
  version: string;
  description?: string;
  mateVersionRange: string;
  testedMateVersion: string;
  requiredFiles: string[];
};

const workspaceRoot = process.cwd();
const templatesRoot = path.join(workspaceRoot, 'templates');

function assertNonEmpty(value: unknown, field: string): asserts value is string {
  if (typeof value !== 'string' || value.trim().length === 0) {
    throw new Error(`Invalid template manifest field: ${field}`);
  }
}

async function readManifest(templateDir: string): Promise<TemplateManifest> {
  const raw = await readFile(path.join(templateDir, 'template.json'), 'utf8');
  const manifest = JSON.parse(raw) as Partial<TemplateManifest>;

  assertNonEmpty(manifest.name, 'name');
  assertNonEmpty(manifest.version, 'version');
  assertNonEmpty(manifest.mateVersionRange, 'mateVersionRange');
  assertNonEmpty(manifest.testedMateVersion, 'testedMateVersion');
  assertMateCompatibility(manifest.testedMateVersion, manifest.mateVersionRange);
  if (process.env.MATE_VERSION) assertMateCompatibility(process.env.MATE_VERSION, manifest.mateVersionRange);

  if (!Array.isArray(manifest.requiredFiles) || manifest.requiredFiles.length === 0) {
    throw new Error('Invalid template manifest field: requiredFiles');
  }

  return {
    name: manifest.name,
    version: manifest.version,
    description: manifest.description,
    mateVersionRange: manifest.mateVersionRange,
    testedMateVersion: manifest.testedMateVersion,
    requiredFiles: manifest.requiredFiles,
  };
}

async function validateTemplate(templateName: string) {
  const templateDir = path.join(templatesRoot, templateName);
  const manifest = await readManifest(templateDir);

  if (manifest.name !== templateName) {
    throw new Error(`Template '${templateName}' manifest name must match directory name`);
  }

  for (const relativePath of manifest.requiredFiles) {
    await access(path.join(templateDir, relativePath));
  }
}

async function main() {
  const entries = await readdir(templatesRoot, { withFileTypes: true });
  const templateNames = entries.filter((entry) => entry.isDirectory()).map((entry) => entry.name);

  if (templateNames.length === 0) {
    throw new Error('No templates found under templates/');
  }

  for (const templateName of templateNames) {
    await validateTemplate(templateName);
  }

  process.stdout.write(`Validated ${templateNames.length} template(s) successfully.\n`);
}

await main();
