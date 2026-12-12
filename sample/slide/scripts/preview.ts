// Optional visual QA of the actual PPTX, separate from native-element generation.
import { execFileSync } from 'node:child_process';
import { mkdtemp, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const output = fileURLToPath(new URL('../output/', import.meta.url));
const temp = await mkdtemp(join(tmpdir(), 'ai-guide-pptx-preview-'));
try {
  execFileSync(process.env.LIBREOFFICE_PATH || 'libreoffice', [
    `-env:UserInstallation=${pathToFileURL(join(temp, 'profile')).href}`,
    '--headless', '--convert-to', 'pdf', '--outdir', temp, `${output}/ai-guide.pptx`,
  ], { stdio: 'inherit', timeout: 60000 });
  execFileSync('pdftoppm', ['-scale-to', '960', '-png', `${temp}/ai-guide.pdf`, `${temp}/slide`]);
  execFileSync('ffmpeg', ['-v', 'error', '-y', '-framerate', '1', '-start_number', '1', '-i', `${temp}/slide-%d.png`,
    '-vf', 'tile=2x3:nb_frames=6:padding=16:margin=16:color=white', '-frames:v', '1', '-update', '1', `${output}/preview.png`]);
  console.log(`PPTX contact sheet: ${output}/preview.png`);
} finally {
  await rm(temp, { recursive: true, force: true });
}
