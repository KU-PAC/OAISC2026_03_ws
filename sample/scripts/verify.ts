import assert from 'node:assert/strict';
import { mkdir, writeFile, readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import { preview } from 'vite';
import { launchBrowser } from './browser.ts';
import { videoConfig, effects } from '@ai-guide/shared/research';
import { guide, useCases, steps, workedExample } from '@ai-guide/shared/content';

const results = fileURLToPath(new URL('../test-results/',import.meta.url));
await mkdir(results,{recursive:true});
const server = await preview({root:fileURLToPath(new URL('../website/',import.meta.url)),preview:{host:'127.0.0.1',port:4176,strictPort:true}});
const browser = await launchBrowser().catch(async error=>{
  await new Promise<void>(resolve=>server.httpServer.close(()=>resolve()));
  throw error;
});
const errors:string[]=[];
const external:string[]=[];
const checks:string[]=[];
try {
  const url=server.resolvedUrls!.local[0];
  const context=await browser.newContext({permissions:['clipboard-read','clipboard-write'],reducedMotion:'reduce'});
  const page=await context.newPage();
  page.on('pageerror',e=>errors.push(e.message));
  page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:')) external.push(r.url());});
  await page.goto(url);
  await page.evaluate(()=>document.fonts.ready);
  assert.equal(await page.title(),guide.title);
  assert.equal(await page.locator('.steps > li').count(),steps.length);
  assert.equal(await page.locator('.case').count(),4);
  for(const width of [1440,768,390,320]) {
    await page.setViewportSize({width,height:1000});
    await page.screenshot({path:`${results}/website-${width}.png`,fullPage:true});
    const overflow=await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1);
    assert.equal(overflow,false,`Horizontal overflow at ${width}px`);
    const clipped=await page.locator('h1,h2,h3').evaluateAll(els=>els.filter(el=>el.scrollWidth>el.clientWidth+2).map(el=>el.textContent));
    assert.deepEqual(clipped,[],`Clipped headings at ${width}px`);
    checks.push(`${width}px: no overflow or clipped headings`);
  }
  await page.setViewportSize({width:1440,height:1000});
  await page.getByText('補足：論証点検の作例を開く',{exact:true}).click();
  const original = page.locator('.manuscript-leap');
  assert.equal(await original.textContent(), workedExample.leap);
  await page.getByRole('button',{name:'原典で照合',exact:true}).click();
  assert.equal(await page.getByRole('button',{name:'原典で照合',exact:true}).getAttribute('aria-pressed'),'true');
  assert.ok((await page.locator('#example-detail').textContent())!.includes('生成AIの利用経験率'));
  // The draft remains in view while its supporting evidence changes.
  assert.equal(await original.textContent(), workedExample.leap);
  await page.getByRole('button',{name:'修正と説明',exact:true}).focus();
  await page.keyboard.press('Space');
  assert.ok((await page.locator('.example-revision').textContent())!.includes(workedExample.after));
  for (const width of [1440,390,320]) {
    await page.setViewportSize({width,height:1000});
    assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth>innerWidth+1),false,`Example overflow at ${width}px`);
    await page.locator('#example').screenshot({path:`${results}/example-${width}.png`});
  }
  await page.getByRole('button',{name:'初稿と指摘',exact:true}).click();
  assert.equal(await page.locator('.example-revision').count(),0);
  assert.ok((await page.locator('#example-detail').textContent())!.includes(workedExample.response));
  checks.push('Worked example: evidence inspection, keyboard revision, return to draft, responsive comparison');
  await page.setViewportSize({width:1440,height:1000});
  await page.getByRole('link',{name:'実践の6手順を見る',exact:true}).click();
  assert.equal(new URL(page.url()).hash,'#practice');
  await page.getByRole('button',{name:'学習の質問例をコピー',exact:true}).click();
  await page.getByRole('status').first().filter({hasText:'コピーしました'}).waitFor();
  assert.equal(await page.evaluate(()=>navigator.clipboard.readText()),useCases[0].prompt);
  assert.ok(await page.getByRole('status').first().textContent());
  checks.push('Anchor navigation and clipboard copy work');
  // Exercise the failure path on insecure/unsupported clipboard environments as well.
  await page.evaluate("Object.defineProperty(navigator, 'clipboard', {configurable:true, value:{writeText:async function(){throw new Error('Clipboard unavailable');}}})");
  await page.getByRole('button',{name:'レポートの質問例をコピー',exact:true}).click();
  assert.equal(await page.getByRole('textbox',{name:'レポートの質問例を手動コピー'}).inputValue(),useCases[1].prompt);
  checks.push('Manual copy fallback works');
  await page.getByText('元レポートを読む',{exact:true}).click();
  assert.ok((await page.locator('.report pre').textContent())!.includes('エグゼクティブサマリー'));
  const reportLink=await page.getByRole('link',{name:'元レポートをダウンロード'}).getAttribute('href');
  const reportResponse=await context.request.get(new URL(reportLink!,url).toString());
  assert.equal(reportResponse.status(),200);
  assert.ok((await reportResponse.text()).includes('日本の大学生のAI利活用'));
  for(const [name,signature,offset] of [['pdf','%PDF',0],['pptx','PK',0],['mp4','ftyp',4]] as const) {
    const response=await context.request.get(`${url}downloads/ai-guide.${name}`);
    assert.equal(response.status(),200,`${name} download`);
    const body=await response.body();
    assert.equal(body.subarray(offset,offset+signature.length).toString(),signature);
    const originalFile = {pdf:'flyer',pptx:'slide',mp4:'video'}[name];
    assert.ok(body.equals(await readFile(new URL(`../${originalFile}/output/ai-guide.${name}`,import.meta.url))),`${name} download must match latest output`);
  }
  checks.push('Original report and all three output downloads return real files');
  const movie=page.locator('video.guide-video');
  assert.equal(await movie.getAttribute('controls'),'');
  assert.equal(await movie.getAttribute('autoplay'),null);
  const poster=await context.request.get(new URL((await movie.getAttribute('poster'))!,url).toString());
  assert.equal(poster.status(),200);
  assert.ok((await poster.body()).equals(await readFile(new URL(`../video/output/frame-${videoConfig.poster}.png`,import.meta.url))));
  checks.push('Video preview has controls, no autoplay, and current representative poster');
  // Real static files must load with external traffic blocked.
  const offline=await context.newPage();
  await offline.route('**/*',route=>route.request().url().startsWith(url)?route.continue():route.abort());
  await offline.goto(url);
  await offline.evaluate(()=>document.fonts.ready);
  assert.equal(await offline.locator('.steps > li').count(),6);
  await offline.close();
  assert.deepEqual(errors,[]);
  assert.deepEqual(external,[]);
  checks.push('No browser errors or runtime external requests');

  // Inspect the actual OpenXML package, PDF page geometry and encoded video.
  const root=fileURLToPath(new URL('../',import.meta.url));
  const openXml=execFileSync('python3',['-c',`
import zipfile,xml.etree.ElementTree as E,json
from pathlib import Path
p=Path(${JSON.stringify(root)})/'slide/output/ai-guide.pptx'
ns={'p':'http://schemas.openxmlformats.org/presentationml/2006/main','a':'http://schemas.openxmlformats.org/drawingml/2006/main'}
with zipfile.ZipFile(p) as z:
 names=[n for n in z.namelist() if __import__('re').fullmatch(r'ppt/slides/slide[0-9]+.xml',n)]
 assert len(names)==6
 shape_counts=[]
 for n in sorted(names):
  e=E.fromstring(z.read(n)); native=e.findall('.//p:sp',ns); shape_counts.append(len(native)); assert len(native)>8
  assert len(e.findall('.//a:t',ns))>8
  for off in e.findall('.//a:xfrm/a:off',ns):
   assert int(off.attrib['x'])>=0 and int(off.attrib['y'])>=0
 charts=[n for n in z.namelist() if __import__('re').fullmatch(r'ppt/charts/chart[0-9]+.xml',n)]
 assert len(charts)==2
 assert any(n.endswith('.xlsx') for n in z.namelist())
 assert b'92.2' in z.read(charts[0])
 size=E.fromstring(z.read('ppt/presentation.xml')).find('p:sldSz',ns)
 assert abs(int(size.attrib['cx'])/int(size.attrib['cy'])-16/9)<0.001
 print(json.dumps({'slides':len(names),'nativeShapes':shape_counts,'editableCharts':len(charts)}))
`],{encoding:'utf8'});
  checks.push(`PPTX: ${openXml.trim()}`);
  const pdfInfo=execFileSync('pdfinfo',[`${root}/flyer/output/ai-guide.pdf`],{encoding:'utf8'});
  assert.match(pdfInfo,/Pages:\s+1/);
  const pageSize=pdfInfo.match(/Page size:\s+([\d.]+) x ([\d.]+) pts \(A4\)/);
  assert.ok(pageSize,'A4 page geometry');
  assert.ok(Math.abs(Number(pageSize[1])-595.276)<1 && Math.abs(Number(pageSize[2])-841.89)<1,'A4 dimensions within PDF rounding tolerance');
  const pdfText=execFileSync('pdftotext',[`${root}/flyer/output/ai-guide.pdf`,'-'],{encoding:'utf8'});
  for(const step of steps) assert.ok(pdfText.includes(step.title),`Missing Japanese text: ${step.title}`);
  for (const value of ['46.7','68.2','92.2','60.9','63.4','13.7','-5.4','36.1','-0.4']) assert.ok(pdfText.includes(value),`Missing figure value: ${value}`);
  assert.ok(pdfText.includes('95%'));
  assert.ok(effects[1].value+1.96*effects[1].se<0, 'Base exam interval excludes zero');
  assert.ok(effects[3].value-1.96*effects[3].se<0 && effects[3].value+1.96*effects[3].se>0, 'Tutor exam interval includes zero');
  checks.push('PDF: one A4 page, six steps, both survey figures, study estimates and confidence-interval label');
  const probe=JSON.parse(execFileSync('ffprobe',['-v','error','-show_streams','-show_format','-of','json',`${root}/video/output/ai-guide.mp4`],{encoding:'utf8'}));
  const video=probe.streams.find((s:{codec_type:string})=>s.codec_type==='video');
  assert.equal(video.width,1920);assert.equal(video.height,1080);assert.equal(video.r_frame_rate,'30/1');assert.equal(video.codec_name,'h264');assert.equal(Number(video.nb_frames),1800);assert.equal(Number(probe.format.duration),60);
  assert.ok((await readFile(`${root}/video/output/description.md`,'utf8')).includes('利用を開示'));
  checks.push('MP4: H.264, 1920×1080, 30fps, 1800 frames, 60 seconds; description present');
  await writeFile(`${results}/report.json`,JSON.stringify({checkedAt:'2026-12-05',checks,errors,external},null,2)+'\n');
  console.log(checks.join('\n'));
} finally {
  await browser.close();
  await new Promise<void>((resolve,reject)=>server.httpServer.close(error=>error?reject(error):resolve()));
}
