import { createServer } from 'vite';
import { fileURLToPath } from 'node:url';
import { mkdir } from 'node:fs/promises';
import assert from 'node:assert/strict';
import { launchBrowser } from '../../scripts/browser.ts';

const root = fileURLToPath(new URL('../', import.meta.url));
const out = fileURLToPath(new URL('../output/', import.meta.url));
await mkdir(out, { recursive: true });
const server = await createServer({ root, server: { host: '127.0.0.1', port: 0, strictPort: false } });
await server.listen();
const browser = await launchBrowser().catch(async error=>{ await server.close(); throw error; });
try {
  const page = await browser.newPage({ viewport: { width: 1000, height: 1300 }, deviceScaleFactor: 2 });
  await page.goto(server.resolvedUrls!.local[0]);
  await page.evaluate(()=>document.fonts.ready);
  await page.emulateMedia({ media: 'print' });
  const sheet = page.locator('.sheet');
  assert.equal(await sheet.locator('figure svg[role=img]').count(),3,'A4 must contain three real vector data figures');
  const metrics = await sheet.evaluate(el=>({height: el.clientHeight, scroll: el.scrollHeight, footerBottom: el.querySelector('footer')!.getBoundingClientRect().bottom, bottom: el.getBoundingClientRect().bottom}));
  assert.ok(metrics.scroll <= metrics.height + 2 && metrics.footerBottom <= metrics.bottom + 1, `A4 content overflows: ${JSON.stringify(metrics)}`);
  await page.pdf({ path: `${out}/ai-guide.pdf`, printBackground: true, preferCSSPageSize: true });
  await sheet.screenshot({ path: `${out}/ai-guide.png` });
  console.log(`A4 PDF and PNG generated in ${out}`);
} finally { await browser.close(); await server.close(); }
