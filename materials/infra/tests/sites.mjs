import assert from 'node:assert/strict';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { existsSync } from 'node:fs';
import { readFile, mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { loadConfig, readManifest, repoRoot, buildRoot, siteIds } from '../lib.mjs';

// Serve only the prepared public files, with no Vite dev server or SPA fallback.
const { chromium } = createRequire(path.join(repoRoot, 'materials/package.json'))('playwright');
const manifest = await readManifest(loadConfig());
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || (existsSync('/opt/google/chrome/chrome') ? '/opt/google/chrome/chrome' : chromium.executablePath()),
  args: ['--no-sandbox', '--disable-dev-shm-usage'],
});
const servers = [];
const results = [];
const screenshots = path.join(buildRoot, 'screenshots');
await mkdir(screenshots, { recursive: true });
try {
  for (const id of siteIds) {
    const listing = new Map(manifest.sites[id].files.map(file => [file.key, file]));
    const server = createServer(async (request, response) => {
      try {
        let key = decodeURIComponent(new URL(request.url, 'http://localhost').pathname).slice(1);
        if (!key) key = 'index.html';
        if (!listing.has(key)) { response.writeHead(404); response.end('Not found'); return; }
        const item = listing.get(key);
        response.writeHead(200, { 'content-type': item.content_type, 'cache-control': item.cache_control });
        response.end(request.method === 'HEAD' ? undefined : await readFile(path.join(buildRoot, id, key)));
      } catch { response.writeHead(500); response.end('Read failed'); }
    });
    servers.push(server);
    await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
    const origin = `http://127.0.0.1:${server.address().port}`;
    const page = await browser.newPage({ viewport: { width: 1440, height: 1000 }, reducedMotion: 'reduce' });
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(origin);
    await page.locator('h1').waitFor();
    await page.evaluate(() => document.fonts.ready);
    if (id === 'materials') {
      assert.match(await page.title(), /質問箱で学ぶバックエンド開発/);
      assert.equal(await page.locator('.presentation').count(), 1);
      await page.getByRole('button', { name: '次の段階へ' }).click();
      await page.getByText('✓ 回答済み', { exact: true }).waitFor();
      await page.getByRole('button', { name: '次の段階へ' }).click();
      await page.locator('.attendance-link').first().waitFor();
      assert.equal(await page.locator('.attendance-link').count(), 2);
    } else {
      assert.equal(await page.title(), '授業の質問箱');
      assert.ok(await page.getByRole('button', { name: 'ログインする' }).isVisible());
    }
    await page.screenshot({ path: path.join(screenshots, `${id}-desktop.png`) });
    const missing = await page.request.get(`${origin}/assets/does-not-exist.js`);
    assert.equal(missing.status(), 404);
    assert.deepEqual(errors, []);
    results.push({ site: id, title: await page.title(), files: listing.size, browser_errors: errors, missing_asset_status: 404 });
    console.log(`Prepared ${id}: correct application, opening, QR cards and missing-file errors verified`);
    await page.close();
  }
  await writeFile(path.join(buildRoot, 'site-check.json'), JSON.stringify({ checked_at: new Date().toISOString(), results }, null, 2) + '\n');
} finally {
  await browser.close();
  await Promise.all(servers.map(server => new Promise(resolve => server.close(resolve))));
}
