#!/usr/bin/env node
// Checks the packages as users get them: packs them, installs the tarballs in a folder outside
// the workspace, then
//   1. runs the whole demo test suite against the packed @breads8988/pw-core,
//   2. creates a project from the template and runs its `pnpm check`.
//
//   node scripts/verify-packages.mjs [--keep]
//
// --keep leaves the temporary folder in place to look at it afterwards.
import { execFileSync } from 'node:child_process';
import { cp, mkdtemp, readdir, readFile, rm, writeFile } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { basename, join, resolve } from 'node:path';
import { parseArgs } from 'node:util';

const repoRoot = resolve(import.meta.dirname, '..');
const { values: options } = parseArgs({ options: { keep: { type: 'boolean', default: false } } });

// Run pnpm the same way this script was started (`pnpm verify-packages` or `npx pnpm@x ...`).
const pnpmScript = process.env.npm_execpath;
const pnpmCommand = pnpmScript !== undefined && /\.c?js$/.test(pnpmScript)
  ? { file: process.execPath, prefix: [pnpmScript] }
  : { file: pnpmScript ?? 'pnpm', prefix: [] };

function pnpm(args, workingDir) {
  console.log(`\n$ pnpm ${args.join(' ')}   (in ${workingDir})`);
  execFileSync(pnpmCommand.file, [...pnpmCommand.prefix, ...args], { cwd: workingDir, stdio: 'inherit' });
}

async function readJson(filePath) {
  return JSON.parse(await readFile(filePath, 'utf8'));
}

async function writeJson(filePath, value) {
  await writeFile(filePath, `${JSON.stringify(value, null, 2)}\n`);
}

const generatedNames = new Set([
  'node_modules',
  '.auth',
  '.features-gen',
  'playwright-report',
  'test-results',
  'blob-report',
  'cucumber-report',
]);
const skipGenerated = (sourcePath) => !generatedNames.has(basename(sourcePath));

const workDir = await mkdtemp(join(tmpdir(), 'pw-core-verify-'));
const tarballDir = join(workDir, 'tarballs');
const rootPackage = await readJson(join(repoRoot, 'package.json'));

try {
  // Pack exactly what npm would publish.
  pnpm(['build'], repoRoot);
  pnpm(['--filter', 'shadcn-app', 'build'], repoRoot);
  for (const packageDir of ['packages/core', 'packages/eslint-config']) {
    pnpm(['pack', '--pack-destination', tarballDir], join(repoRoot, packageDir));
  }

  const tarballFiles = await readdir(tarballDir);
  const tarballFor = (packageName) => {
    const filePrefix = `${packageName.replace('@', '').replace('/', '-')}-`;
    const fileName = tarballFiles.find((candidate) => candidate.startsWith(filePrefix));
    if (fileName === undefined) {
      throw new Error(`No tarball for ${packageName} in ${tarballDir}`);
    }
    return `file:${join(tarballDir, fileName)}`;
  };

  // 1. The demo, outside the workspace, on the packed core.
  const demoDir = join(workDir, 'examples', 'demo');
  await cp(join(repoRoot, 'examples', 'demo'), demoDir, { recursive: true, filter: skipGenerated });
  await cp(join(repoRoot, 'examples', 'shadcn-app', 'dist'), join(workDir, 'examples', 'shadcn-app', 'dist'), {
    recursive: true,
  });
  const demoPackage = await readJson(join(demoDir, 'package.json'));
  demoPackage.devDependencies['@breads8988/pw-core'] = tarballFor('@breads8988/pw-core');
  demoPackage.scripts.test = 'bddgen && playwright test';
  demoPackage.packageManager = rootPackage.packageManager;
  await writeJson(join(demoDir, 'package.json'), demoPackage);
  pnpm(['install'], demoDir);
  pnpm(['test'], demoDir);

  // 2. A new project from the template, on both packed packages.
  const projectDir = join(workDir, 'new-project');
  execFileSync(process.execPath, [join(repoRoot, 'scripts', 'create-project.mjs'), projectDir], { stdio: 'inherit' });
  const projectPackage = await readJson(join(projectDir, 'package.json'));
  for (const packageName of ['@breads8988/pw-core', '@breads8988/eslint-config']) {
    projectPackage.devDependencies[packageName] = tarballFor(packageName);
  }
  await writeJson(join(projectDir, 'package.json'), projectPackage);
  pnpm(['install'], projectDir);
  pnpm(['check'], projectDir);

  console.log('\nThe packed packages work outside the workspace.');
} finally {
  if (options.keep) {
    console.log(`Kept ${workDir}`);
  } else {
    await rm(workDir, { recursive: true, force: true });
  }
}
