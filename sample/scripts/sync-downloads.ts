import { copyFile, mkdir, readFile, writeFile } from 'node:fs/promises';
import { videoConfig } from '@ai-guide/shared/research';
const files = [['flyer/output/ai-guide.pdf','ai-guide.pdf'],['slide/output/ai-guide.pptx','ai-guide.pptx'],['video/output/ai-guide.mp4','ai-guide.mp4'],[`video/output/frame-${videoConfig.poster}.png`,'ai-guide-poster.png']] as const;
const target = new URL('../website/public/downloads/',import.meta.url);
await mkdir(target,{recursive:true});
for(const [from,to] of files) await copyFile(new URL(`../${from}`,import.meta.url),new URL(to,target));
const description = (await readFile(new URL('../video/output/description.md', import.meta.url), 'utf8'))
  .replace('../../references/deep-research-report.md', '../index.html#sources')
  .replace('[Webの起動手順](../../website/README.md)', '[Webガイドの研究結果](../index.html#learning)');
await writeFile(new URL('video-description.md', target), description);
console.log('PDF, PPTX, MP4, poster and web-linked video description copied into website/public/downloads');
