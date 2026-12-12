import assert from 'node:assert/strict';
import { spawnSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const filename=process.argv[2]??fileURLToPath(new URL('../output/ai-guide.mp4',import.meta.url));
const fps=8,width=436,height=130,size=width*height;
// Only the main explanatory figure: exclude title, captions and chapter progress.
// A slowly filling progress bar must not disguise a static scene.
const result=spawnSync('ffmpeg',['-v','error','-i',filename,'-vf',
  `crop=iw*0.908333:ih*0.481481:iw*0.045833:ih*0.268519,scale=${width}:${height},fps=${fps},format=gray`,
  '-f','rawvideo','-pix_fmt','gray','pipe:1'],{maxBuffer:64*1024*1024});
if(result.error)throw result.error;
assert.equal(result.status,0,result.stderr.toString());
const frames=result.stdout.length/size;
assert.equal(frames,480,'Expected a complete 60-second decode');
const ranges=[[0,8],[8,16],[16,30],[30,42],[42,54],[54,60]];
const names=['普及','検証知識','実験の評価切替','代替／補完','一枚の原稿の工程','評価'];
const reports=ranges.map(([from,to],index)=>{
  let run=0,longest=0,quiet=0;
  for(let i=Math.max(1,from*fps);i<to*fps;i++){
    let sum=0,changed=0;
    for(let p=0;p<size;p++){
      const d=Math.abs(result.stdout[i*size+p]-result.stdout[(i-1)*size+p]);
      sum+=d;if(d>=10)changed++;
    }
    // Ignore codec noise and tiny cursor movements. This is a pacing diagnostic,
    // not a substitute for visual review of the motion's meaning or legibility.
    const still=sum/size<0.15&&changed/size<0.0012;
    if(still){quiet++;run++;longest=Math.max(longest,run);}else run=0;
  }
  return {chapter:names[index],lowChangeSeconds:quiet/fps,longestLowChangeSeconds:longest/fps};
});
console.log(JSON.stringify({filename,samplingFps:fps,region:'main figure only',reports},null,2));
if(!process.argv.includes('--report-only')){
  for(const r of reports)assert.ok(r.longestLowChangeSeconds<=2.5,`${r.chapter}: main figure is quiet for ${r.longestLowChangeSeconds}s`);
  console.log('Motion pacing passed: no main-figure hold exceeds 2.5 seconds.');
}
