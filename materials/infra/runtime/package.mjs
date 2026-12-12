import assert from 'node:assert/strict';
import { copyFile, mkdir, mkdtemp, rm, rename } from 'node:fs/promises';
import { existsSync, readFileSync } from 'node:fs';
import path from 'node:path';
import { buildRoot, repoRoot, run } from '../lib.mjs';

assert.ok(process.platform === 'linux' && process.arch === 'x64' && Number(process.versions.node.split('.')[0]) >= 24,
  'Build the EC2 release on Ubuntu 24.04 x86_64 with Node 24 or later');
const sample = path.join(repoRoot, 'sample');
await mkdir(buildRoot, { recursive: true });
const stage = await mkdtemp(path.join(buildRoot, 'runtime-'));
try {
  await copyFile(process.execPath, path.join(stage, 'node'));
  const lock = JSON.parse(readFileSync(path.join(sample, 'package-lock.json'), 'utf8'));
  const packages = Object.entries(lock.packages)
    .filter(([key, dep]) => key.startsWith('node_modules/') && !dep.dev && existsSync(path.join(sample, key)))
    .map(([key]) => key);
  assert.ok(packages.includes('node_modules/better-sqlite3'));
  const archive = path.join(stage, 'api.tar.gz');
  run('tar', ['--sort=name', '--mtime=@0', '--owner=0', '--group=0', '--numeric-owner', '-czf', archive,
    '-C', stage, 'node', '-C', sample, 'package.json', '04-auth/app.ts', '04-auth/server.ts', 'src/http.ts',
    '03-sqlite-drizzle/database.ts', '03-sqlite-drizzle/schema.ts', '03-sqlite-drizzle/migrations', ...packages.sort()]);
  await rename(archive, path.join(buildRoot, 'api.tar.gz'));
} finally {
  await rm(stage, { recursive: true, force: true });
}
