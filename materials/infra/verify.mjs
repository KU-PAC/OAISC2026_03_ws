import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
import { hash, loadConfig, readManifest, terraformTargets, selectSites, buildRoot } from './lib.mjs';

const selectedSites = selectSites(process.argv.slice(2));
const config = loadConfig();
const manifest = await readManifest(config);
const targets = terraformTargets(config);

async function request(url, options = {}) {
  return fetch(url, { redirect: 'manual', signal: AbortSignal.timeout(30000), ...options });
}
for (const id of selectedSites) {
  const origin = targets[id].url;
  const listing = manifest.sites[id].files;
  let index = 0;
  await Promise.all(Array.from({ length: Math.min(8, listing.length) }, async () => {
    while (index < listing.length) {
      const item = listing[index++];
      const response = await request(`${origin}/${item.key.split('/').map(encodeURIComponent).join('/')}`);
      assert.equal(response.status, 200, `${id}/${item.key}: status`);
      assert.equal(hash(Buffer.from(await response.arrayBuffer())), item.sha256, `${id}/${item.key}: deployed content`);
      assert.equal(response.headers.get('content-type')?.split(';')[0].toLowerCase(), item.content_type.split(';')[0], `${id}/${item.key}: MIME`);
      assert.equal(response.headers.get('cache-control'), item.cache_control, `${id}/${item.key}: cache policy`);
    }
  }));
  const home = await request(origin);
  assert.equal(home.status, 200, `${id}: root status`);
  assert.equal(hash(Buffer.from(await home.arrayBuffer())), hash(await readFile(path.join(buildRoot, id, 'index.html'))));
  const redirect = await request(origin.replace('https:', 'http:'));
  assert.equal(redirect.status, 301, `${id}: HTTPS redirect`);
  assert.equal(new URL(redirect.headers.get('location')).origin, origin);
  for (const missing of ['assets/nonexistent-release-check.js', 'downloads/nonexistent-release-check.pdf']) {
    const response = await request(`${origin}/${missing}`);
    assert.ok([403, 404].includes(response.status), `${id}: missing file must keep its real error status`);
    await response.arrayBuffer();
  }
  console.log(`Verified ${listing.length} files, MIME, cache headers, HTTPS and root: ${origin}`);
}
