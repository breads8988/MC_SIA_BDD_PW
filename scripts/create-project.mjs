#!/usr/bin/env node
// Creates a new test project from templates/project.
//
//   node scripts/create-project.mjs <target-dir> [--name <package-name>] [--local]
//
// The template depends on the core packages with `workspace:*`. In the new project they become
// `^<current version>` (installed from GitHub Packages, private), or with --local a `file:` link to this
// checkout's packages, to try the template before the packages are published.
import { cp, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { existsSync } from 'node:fs';
import { basename, join, relative, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const repoRoot = resolve(import.meta.dirname, '..');
const templateDir = join(repoRoot, 'templates', 'project');
const corePackageDirs = {
  '@breads8988/pw-core': join(repoRoot, 'packages', 'core'),
  '@breads8988/eslint-config': join(repoRoot, 'packages', 'eslint-config'),
};
// Generated or private files that must not be copied even if they exist in the template folder.
const skippedNames = new Set([
  'node_modules',
  '.env',
  '.auth',
  '.features-gen',
  'playwright-report',
  'test-results',
  'blob-report',
  'cucumber-report',
]);

const { values: options, positionals } = parseArgs({
  allowPositionals: true,
  options: {
    name: { type: 'string' },
    local: { type: 'boolean', default: false },
  },
});

const [targetArgument] = positionals;
if (targetArgument === undefined) {
  console.error('Usage: node scripts/create-project.mjs <target-dir> [--name <package-name>] [--local]');
  process.exit(1);
}

const targetDir = resolve(targetArgument);
if (existsSync(targetDir) && (await readdir(targetDir)).length > 0) {
  console.error(`${targetDir} already exists and is not empty.`);
  process.exit(1);
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

async function coreDependencyVersion(packageName) {
  const packageDir = corePackageDirs[packageName];
  if (options.local) {
    return `file:${packageDir}`;
  }
  const corePackage = await readJson(join(packageDir, 'package.json'));
  return `^${corePackage.version}`;
}

await mkdir(targetDir, { recursive: true });
await cp(templateDir, targetDir, {
  recursive: true,
  filter: (sourcePath) => !skippedNames.has(basename(sourcePath)),
});

const projectPackagePath = join(targetDir, 'package.json');
const projectPackage = await readJson(projectPackagePath);
const rootPackage = await readJson(join(repoRoot, 'package.json'));

projectPackage.name = options.name ?? basename(targetDir);
projectPackage.packageManager = rootPackage.packageManager;
for (const packageName of Object.keys(corePackageDirs)) {
  projectPackage.devDependencies[packageName] = await coreDependencyVersion(packageName);
}
await writeFile(projectPackagePath, `${JSON.stringify(projectPackage, null, 2)}\n`);

const relativeDir = relative(process.cwd(), targetDir);
const shownDir = relativeDir.startsWith('..') ? targetDir : relativeDir;
console.log(`Created ${projectPackage.name} in ${shownDir}

Next steps:
  cd ${shownDir}
  git init${options.local ? '' : '\n  pnpm config set --location=global //npm.pkg.github.com/:_authToken <token with read:packages>'}
  pnpm install
  pnpm check
  cp .env.example .env    # then set the URLs in project.config.ts and the credentials in .env
  pnpm exec playwright install chromium
  pnpm test`);
