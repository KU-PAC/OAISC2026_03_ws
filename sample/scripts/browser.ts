import { chromium } from 'playwright';
import { existsSync } from 'node:fs';
export function browserPath() {
  if (process.env.CHROME_PATH) return process.env.CHROME_PATH;
  if (existsSync('/opt/google/chrome/chrome')) return '/opt/google/chrome/chrome';
  if (existsSync(chromium.executablePath())) return chromium.executablePath();
  return undefined;
}
export const launchBrowser = () => chromium.launch({ executablePath: browserPath(), args: ['--no-sandbox', '--disable-dev-shm-usage'] });
