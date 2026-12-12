import { bundle } from '@remotion/bundler';
import { renderMedia, renderStill, selectComposition } from '@remotion/renderer';
import { fileURLToPath } from 'node:url';
import { mkdir, writeFile, readdir, unlink } from 'node:fs/promises';
import { browserPath } from '../../scripts/browser.ts';
import { guide, steps, adoptionNote } from '@ai-guide/shared/content';
import { research, videoConfig as config, references, gapNote, effectNote } from '@ai-guide/shared/research';

const preview=process.argv.includes('--preview');
const out=fileURLToPath(new URL('../output/',import.meta.url));
await mkdir(out,{recursive:true});
const serveUrl=await bundle({entryPoint:fileURLToPath(new URL('../src/index.ts',import.meta.url))});
const browserExecutable=browserPath()??null;
const chromiumOptions={disableWebSecurity:false};
const composition=await selectComposition({serveUrl,id:'StudentAIGuide',browserExecutable,chromiumOptions});
// Render stills first so every scene can be reviewed before an expensive media render.
for(const frame of config.stills)await renderStill({serveUrl,composition,frame,output:`${out}/frame-${frame}.png`,browserExecutable,chromiumOptions});
if(!process.argv.includes('--stills-only')) {
  let reported=-1;
  await renderMedia({serveUrl,composition,codec:'h264',pixelFormat:'yuv420p',crf:20,concurrency:2,scale:preview?0.5:1,outputLocation:preview?'/tmp/oaisc-video-preview.mp4':`${out}/ai-guide.mp4`,browserExecutable,chromiumOptions,onProgress:({progress})=>{
    const bucket=Math.floor(progress*10);if(bucket>reported){reported=bucket;console.log(`Video rendering: ${bucket*10}%`);}
  }});
  if(!preview)for(const name of await readdir(out))if(/^frame-\d+\.png$/.test(name)&&!config.stills.some(f=>name===`frame-${f}.png`))await unlink(`${out}/${name}`);
}
const description=`# ${research.title}\n\n${research.scope}\n\n研究上の問い：${research.question}\n\n国内の普及と検証知識、海外RCTでのAI使用中・使用後の評価、代替／補完の解釈、実践モデルと評価設計をつなぐ60秒の研究要約です。高校数学のRCTと大学物理の研究は対象・支援設計・比較条件が異なります。\n\n## 構成\n\n${config.chapters.map(b=>`- ${b.from/config.fps}〜${b.to/config.fps}秒：${b.label}。${b.subtitle}`).join('\n')}\n\n## 時間軸を使った表現\n\n調査値を順に描画して比較し、実験では軸と対象群を固定したまま、AI支援ありの練習から支援なしの試験へ変形します。練習時の棒を点線で残し、試験の近似95%信頼区間を補います。棒の途中の長さはアニメーション上の補間であり、新たな観測値ではありません。\n\n代替と補完は分岐する経路として描き、課題が認知活動を通るかを追います。実践モデルでは一枚の原稿を自力→AI→自力へ移動させ、助言、原典照合、修正、AIを閉じた再現、利用記録を状態の変化で示します。場面内の字幕は説明の進行に合わせて更新します。\n\n## 図表の出典と条件\n\n${adoptionNote}\n\n${gapNote}\n\n${effectNote}\n\n${references.map(r=>`- [${r.id}] [${r.title}](${r.url})：${r.detail}`).join('\n')}\n\n${research.limitation}\n\n## 実践提案\n\n${steps.map(s=>`${s.id}. ${s.title}`).join('\n')}\n\n${research.proposal}\n授業のルールと入力情報の利用条件を確認し、指定された方法で利用を開示する。個人の記録は因果効果の証明ではありません。\n\n原典確認日：${guide.checkedAt}\n元レポート：[本文](../../references/deep-research-report.md)\n詳細ガイド：[Webの起動手順](../../website/README.md)。\n\n無音／1920×1080／30fps／60秒／H.264。\n`;
await writeFile(`${out}/description.md`,description);
console.log(`Research video outputs in ${out}`);
