import assert from 'node:assert/strict';
import { mkdir, cp, writeFile, rm, mkdtemp, rename } from 'node:fs/promises';
import path from 'node:path';
import { loadConfig, configHash, destinations, sources, siteIds, repoRoot, infraRoot, buildRoot, inventory, run } from './lib.mjs';

assert.equal(process.argv.length, 2, 'Usage: node prepare.mjs');
const config = loadConfig();
run('terraform', ['fmt', '-check', infraRoot]);
run('npm', ['run', 'build'], { cwd: path.join(repoRoot, 'materials') });

run('npm', ['run', 'build'], { cwd: path.join(repoRoot, 'sample') });

const stage = await mkdtemp(path.join(infraRoot, '.build-stage-'));
try {
  const manifest = { version: 1, generated_at: new Date().toISOString(), config_sha256: configHash(config), sites: {} };
  for (const id of siteIds) {
    const source = path.join(repoRoot, sources[id]);
    await inventory(source); // Reject hidden files/symlinks before copying.
    const target = path.join(stage, id);
    // The previous workshop's example thumbnails are outside this release.
    await cp(source, target, { recursive: true, filter: file => id !== 'materials' || file !== path.join(source, 'examples') });
    manifest.sites[id] = { source: sources[id], destination: destinations(config)[id], files: await inventory(target) };
    console.log(`Prepared ${id}: ${manifest.sites[id].files.length} files -> ${destinations(config)[id].url}`);
  }
  await writeFile(path.join(stage, 'manifest.json'), JSON.stringify(manifest, null, 2) + '\n');
  await mkdir(buildRoot, { recursive: true });
  for (const id of siteIds) {
    await rm(path.join(buildRoot, id), { recursive: true, force: true });
    await rename(path.join(stage, id), path.join(buildRoot, id));
  }
  await rename(path.join(stage, 'manifest.json'), path.join(buildRoot, 'manifest.json'));
} finally { await rm(stage, { recursive: true, force: true }); }
console.log('Local artifacts are ready. terraform init / plan / apply and AWS uploads were NOT executed.');
