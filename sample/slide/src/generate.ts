import type PptxGenJSConstructor from 'pptxgenjs';
import { createRequire } from 'node:module';
import { mkdir, writeFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import { guide, steps, adoption, adoptionNote } from '@ai-guide/shared/content';
import { research, knowledgeGap, gapNote, effects, effectNote, positiveStudy, mechanisms, references } from '@ai-guide/shared/research';
import { colors, pptxFont } from '@ai-guide/shared/tokens';

const out = fileURLToPath(new URL('../output/', import.meta.url));
await mkdir(out, { recursive: true });
const PptxGenJS: typeof PptxGenJSConstructor = createRequire(import.meta.url)('pptxgenjs');
const deck = new PptxGenJS();
deck.layout = 'LAYOUT_WIDE';
deck.author = 'OAI SC Workshop';
deck.subject = '国内利用実態・検証技能・実験研究のレビューと実践提案';
deck.title = guide.title;
deck.company = 'OAI SC';
deck.theme = { headFontFace: pptxFont, bodyFontFace: pptxFont };
const C = Object.fromEntries(Object.entries(colors).map(([key, value]) => [key, value.slice(1)])) as Record<keyof typeof colors, string>;
type Slide = ReturnType<typeof deck.addSlide>;
type TextOptions = Parameters<Slide['addText']>[1];
function text(s: Slide, value: string, x: number, y: number, w: number, h: number, size = 20, options: TextOptions = {}) {
  s.addText(value, { x, y, w, h, fontFace: pptxFont, fontSize: size, color: C.text, margin: 0, valign: 'middle', breakLine: false, lang: 'ja-JP', ...options });
}
function box(s: Slide, x: number, y: number, w: number, h: number, fill = C.surface, stroke = fill) {
  s.addShape(deck.ShapeType.rect, { x, y, w, h, fill: { color: fill }, line: { color: stroke, width: .8 } });
}
function line(s: Slide, x: number, y: number, w: number, color = C.border, width = 1, h = 0, arrow = false) {
  s.addShape(deck.ShapeType.line, { x, y, w, h, line: { color, width, ...(arrow ? { beginArrowType: 'none', endArrowType: 'triangle' } : {}) } });
}
function tag(s: Slide, value: string, x: number, y: number, w: number, fill = C.surface, color = C.secondary) {
  box(s, x, y, w, .32, fill);
  text(s, value, x + .10, y + .015, w - .20, .28, 11, { bold: true, color });
}
function base(index: number, category: string, title: string, subtitle: string, dark = false) {
  const s = deck.addSlide();
  s.background = { color: dark ? C.primary : C.background };
  const fg = dark ? C.onDark : C.primary;
  line(s, .60, .48, .3, dark ? C.accentOnDark : C.accent, 2.5);
  text(s, category, 1.02, .32, 10, .3, 12, { bold: true, color: dark ? C.mutedOnDark : C.secondary });
  text(s, title, .60, .92, 12.1, .65, 30, { bold: true, color: fg });
  text(s, subtitle, .63, 1.68, 12, .42, 15, { color: dark ? C.mutedOnDark : C.secondary });
  line(s, .60, 6.94, 12.1, dark ? '30435a' : C.border);
  text(s, guide.title, .60, 7.08, 10, .20, 9, { color: dark ? C.mutedOnDark : C.secondary });
  text(s, index <= 5 ? `${String(index).padStart(2, '0')} / 05` : '参考文献', 11.7, 7.04, 1, .25, 10, { color: dark ? C.mutedOnDark : C.secondary, align: 'right' });
  return s;
}
function notes(s: Slide, narration: string) {
  s.addNotes([narration, research.scope, research.limitation, research.proposal,
    `原典確認日：${guide.checkedAt}`, ...references.map(r => `[${r.id}] ${r.title}\n${r.url}\n${r.detail}`), adoptionNote, gapNote, effectNote].join('\n\n'));
}
// 1. 国内の観察事実と、これから検討する研究上の問い。
{
  const s = base(1, '背景 / 国内利用実態', '生成AIの利用経験は、46.7%から92.2%へ拡大', '同系列調査の2023〜2025年値。利用の普及と学習成果を分けて検討する。');
  tag(s, '生成AIの利用経験率［1, 2］', .65, 2.30, 3.6);
  s.addChart(deck.ChartType.bar, [{name:'利用経験率',labels:adoption.map(d=>`${d.year}年`),values:adoption.map(d=>d.value)}], {
    x:.65,y:2.90,w:6.60,h:3.20,barDir:'col',showLegend:false,showValue:true,
    valAxisMinVal:0,valAxisMaxVal:100,valAxisMajorUnit:50,chartColors:[C.primary],
    catAxisLabelFontFace:pptxFont,catAxisLabelFontSize:15,valAxisLabelFontFace:pptxFont,valAxisLabelFontSize:11,
    dataLabelFontFace:pptxFont,dataLabelFontSize:19,dataLabelPosition:'outEnd',dataLabelFormatCode:'0.0',dataLabelColor:C.primary,
    valGridLine:{color:C.border,size:.7},catAxisLineColor:C.border,valAxisLineColor:C.background,
  });
  text(s,'単位：% / 調査年',5.45,2.34,1.7,.24,11,{color:C.secondary,align:'right'});
  line(s,7.65,2.30,0,C.border,1,3.8);
  text(s,'観察から言えること',8.08,2.37,4.5,.35,13,{color:C.secondary,bold:true});
  text(s,'生成AIの利用が\n大学生活に広く浸透',8.08,3.00,4.5,.95,25,{bold:true});
  text(s,'利用経験・現在利用・利用頻度は\n異なる指標として扱う。',8.08,4.25,4.5,.80,18,{color:C.secondary});
  line(s,8.08,5.33,4.5,C.accent,1.5);
  text(s,'研究上の問い',8.08,5.53,4.5,.30,12,{color:C.secondary});
  text(s,'普及は、能力形成につながるか。',8.08,5.98,4.5,.48,20,{bold:true});
  text(s,adoptionNote,.68,6.40,6.55,.34,9,{color:C.secondary,valign:'top'});
  notes(s,'元レポートの「利用実態」に対応。反復横断調査であり、個人の追跡ではない。学習・レポート・研究・就活への応用が広がる一方、利用の量だけでは本人の理解・検証技能を評価できない。');
}
// 2. 検証・引用の不足を原報告の自己申告データとして位置付ける。
{
  const s=base(2,'課題 / 検証・引用の知識','利用の普及に、検証・引用の知識が伴っているか','生成AIを利用する大学・大学院生の自己申告。実技試験の成績とは区別する。');
  tag(s,'「方法を知らない」と回答した割合［3］',.65,2.30,5.0);
  s.addChart(deck.ChartType.bar,[{name:'知らない',labels:['ファクトチェック方法','AI生成文の引用方法'],values:knowledgeGap.map(d=>d.value)}],{
    x:.65,y:2.98,w:7.15,h:2.90,barDir:'bar',showLegend:false,showValue:true,
    valAxisMinVal:0,valAxisMaxVal:100,valAxisMajorUnit:20,chartColors:[C.primary],
    catAxisLabelFontFace:pptxFont,catAxisLabelFontSize:13,valAxisLabelFontFace:pptxFont,valAxisLabelFontSize:11,
    dataLabelFontFace:pptxFont,dataLabelFontSize:20,dataLabelPosition:'outEnd',dataLabelFormatCode:'0.0',dataLabelColor:C.primary,
    valGridLine:{color:C.border,size:.7},catAxisLineColor:C.background,valAxisLineColor:C.border,
  });
  text(s,'単位：% / 2025年 / n=1,148',.72,5.95,6.9,.30,12,{color:C.secondary});
  line(s,8.05,2.30,0,C.border,1,3.70);
  text(s,'測定しているもの',8.48,2.42,4.1,.31,13,{color:C.secondary,bold:true});
  text(s,'検証・引用知識の\n自己認識',8.48,3.05,4.1,.93,25,{bold:true});
  text(s,'「知っている」ことと、\n実際に検証できることも異なる。',8.48,4.24,4.1,.85,18,{color:C.secondary});
  text(s,'出典確認・引用・開示を\n課題と評価の設計に組み込む。',8.48,5.43,4.1,.85,19,{bold:true});
  text(s,'仙台大学AI教育研究チーム（2025）pp.56・59。2025年3月のWeb調査。各設問は独立。\n利用・知識の自己申告は、AIによる学習効果を因果的に示すデータではない。',.70,6.42,11.9,.36,10,{color:C.secondary});
  notes(s,gapNote+'\n元レポートの「検証スキルがボトルネック」に対応。割合は原報告のYes/NoのNo回答を採用。2値を合計しない。');
}
// 3. 同じ実験の、AI使用中と使用後の推定効果を分離して示す。
{
  const s=base(3,'研究結果 / 即時成果と独立遂行','即時成績の改善は、独立遂行を保証しない','研究例［4］：トルコの高校数学・約1,000人。クラス単位の無作為化比較試験（RCT）。');
  text(s,'対照群との差：得点ポイント',.70,2.32,5.3,.28,13,{bold:true});
  const x=(v:number)=>3.25+(v+15)/60*4.95;
  const ys=[3.08,3.73,4.74,5.39];
  [-10,0,10,20,30,40].forEach(v=>{
    line(s,x(v),2.83,0,v===0?C.secondary:C.border,v===0?1.2:.7,2.90);
    text(s,`${v>0?'+':''}${v}`,x(v)-.24,5.89,.48,.24,11,{color:C.secondary,align:'center'});
  });
  effects.forEach((e,i)=>{
    const y=ys[i];text(s,e.short,.72,y-.16,2.40,.32,16,{bold:e.assisted});
    line(s,x(e.value-1.96*e.se),y,x(e.value+1.96*e.se)-x(e.value-1.96*e.se),C.primary,1.6);
    s.addShape(deck.ShapeType.ellipse,{x:x(e.value)-.045,y:y-.045,w:.09,h:.09,line:{color:C.primary,width:1.3},fill:{color:e.assisted?C.primary:C.background}});
    text(s,`${e.value>0?'+':''}${e.value.toFixed(1)}`,8.45,y-.17,.95,.35,18,{bold:true});
  });
  line(s,.70,4.20,8.65,C.border);
  line(s,9.57,2.35,0,C.border,1,3.80);
  tag(s,'別の支援設計では［5］',9.90,2.34,2.72);
  text(s,'構造化チューターで\n直後の成績が改善',9.90,3.02,2.72,1.03,20,{bold:true});
  text(s,'米国・大学物理\n分析対象194人\n対面授業との比較\n2単元のクロスオーバー試験',9.90,4.37,2.72,.94,13,{color:C.secondary});
  text(s,'対象・教材・比較条件が異なる。\n長期保持の検証ではない。',9.90,5.65,2.72,.62,11,{color:C.secondary});
  text(s,'点：推定効果 / 線：近似95%信頼区間（係数±1.96×SE）。得点0〜1を100倍。相対変化率ではない。\n出典：Bastani et al.（2025）, Table 1。高校生の結果を日本の大学生へ直接一般化しない。',.70,6.37,11.9,.40,10,{color:C.secondary});
  notes(s,effectNote+'\nGPT Baseは一般的な対話支援、GPT Tutorは教員の解答・誤答例等とヒント中心の制約を組み込む。TutorのAIなし試験は有意な改善を示さない。「有意差なし」は同等性の証明ではない。\n'+positiveStudy.author+'：'+positiveStudy.population+'。'+positiveStudy.result+'。'+positiveStudy.limit);
}
// 4. 元レポートの機序モデル。定量効果を表す矢印ではない。
{
  const s=base(4,'統合解釈 / 代替と補完','認知活動を代替するか、補完するかで考える','AIの種類だけでなく、思考・想起・自己説明が学習者に残るかを検討する。');
  const xs=[2.20,5.85,9.48], widths=[2.82,2.82,3.10];
  ['AIへの委任','学習者の認知活動','独立遂行への含意'].forEach((v,i)=>text(s,v,xs[i],2.40,widths[i],.35,14,{color:C.secondary,bold:true}));
  mechanisms.forEach((m,i)=>{
    const y=3.03+i*1.62;
    text(s,i===0?'代替':'補完',.70,y+.35,1.10,.42,22,{bold:true,color:i===0?C.secondary:C.primary});
    const nodeLabels=i===0?['解答・文章の代行','思考・想起・練習\nを省略','独立遂行を\n損なう可能性']:['ヒント・質問\n反論','自己説明\n比較・修正','理解・転移を\n支える可能性'];
    nodeLabels.forEach((v,j)=>{
      box(s,xs[j],y,widths[j],1.08,j===2?C.primary:C.surface);
      text(s,v,xs[j]+.19,y+.17,widths[j]-.38,.72,20,{bold:true,color:j===2?C.onDark:C.primary});
      if(j<2)line(s,xs[j]+widths[j]+.11,y+.54,.56,C.accent,1.6,0,true);
    });
  });
  text(s,'統合モデル：元レポート「AI利用は学習成果・課題品質・研究・就職を改善するか」を再構成。\n矢印は定性的な解釈を示す。効果量、発生確率、全研究で実証された因果機序を表すものではない。',.72,6.43,11.90,.36,10,{color:C.secondary});
  notes(s,'元レポートの因果図を再構成。解答代行は短期の遂行を高めても、思考や練習を置き換える危険がある。ヒントや反論は自己説明や比較を促し得る。これらはエビデンスを統合した解釈であり、補完型なら必ず向上するという保証ではない。');
}
// 5. エビデンスから導く運用原則と、その評価設計。
{
  const s=base(5,'実践提案 / Human–AI sandwich','AIとの検討を、自力の思考・検証・再現で挟む','元レポートの統合提案。本人が行う認知活動を保ちながら、探索・比較・表現を支援させる。');
  const xs=[.70,4.50,8.30], widths=[3.30,3.30,4.30];
  ['自力：準備','AI：検討支援','自力：検証・再構成・評価'].forEach((v,i)=>{
    box(s,xs[i],2.37,widths[i],.45,i===1?C.primary:C.surface);
    text(s,v,xs[i]+.15,2.46,widths[i]-.3,.25,13,{bold:true,color:i===1?C.onDark:C.primary});
    if(i<2)line(s,xs[i]+widths[i]+.10,2.60,.30,C.accent,1.7,0,true);
  });
  text(s,'01 自分で考える',.85,3.10,3.0,.40,21,{bold:true});
  text(s,'目的・仮説・初稿を残す。\n何が不明かを言語化する。',.85,3.72,3.0,.76,17);
  text(s,'02 AIと検討する',4.65,3.10,3.0,.40,21,{bold:true});
  text(s,'ヒント・反論・比較案を\n求め、説明を点検する。',4.65,3.72,3.0,.76,17);
  ['03 原典で確かめる','04 自分でまとめ直す','05 AIなしで再現する','06 利用を開示する'].forEach((v,i)=>text(s,v,8.45,3.04+i*.39,4.0,.32,16,{bold:i===2}));
  line(s,.70,4.91,11.90,C.primary,1.2);
  ['評価時点','評価する対象','記録する指標'].forEach((v,i)=>text(s,v,.78+[0,2.65,6.40][i],5.08,[2.4,3.4,5.1][i],.28,12,{color:C.secondary,bold:true}));
  const rows=[['取り組み中','作業の効率','調査・作成・検証を含む時間'],['提出前','成果物の品質','ルーブリック・検証済み引用'],['直後・翌日・1週間後','AIなしの独立遂行','説明・類題・未知問題への転移']];
  rows.forEach((r,i)=>r.forEach((v,j)=>text(s,v,.78+[0,2.65,6.40][j],5.53+i*.35,[2.4,3.4,5.1][j],.29,14,{bold:j===1})));
  text(s,'授業・指導教員のルールを優先し、出典・入力情報・指定された利用開示を確認する。個人の振り返りは因果効果の証明ではない。',.72,6.68,11.88,.18,9,{color:C.secondary});
  notes(s,research.proposal+'\n'+steps.map(t=>`${t.id}. ${t.title}：${t.body}`).join('\n')+'\n評価指標は元レポート「成果を測る評価指標」に対応。時点間で異なるテストを比較する場合は難易度や尺度にも注意する。詳細はWebの用途別・評価の節と、同梱のsample/README.mdを参照。');
}
{
  const s=base(6,'付録 / 参考文献と適用範囲','出典・測定対象・研究デザインを区別する','国内調査は利用実態、海外実験は特定条件での介入効果、実践モデルは元レポートの統合提案。');
  references.forEach((r,i)=>{
    const y=2.30+i*.86;
    text(s,`[${r.id}]`,.70,y,.45,.35,13,{bold:true});
    text(s,r.title,1.23,y,11.3,.39,13,{bold:true});
    text(s,r.url,1.23,y+.43,11.3,.23,10,{color:C.secondary,hyperlink:{url:r.url}});
    if(i<4)line(s,1.23,y+.74,11.3);
  });
  notes(s,'提供レポートの引用記号は書誌情報ではない。今回の図表は原典を照合して再描画した。保持テスト57.5%対68.5%は原典未照合のため掲載しない。Kestin論文は公式DOIとPMC12179260で確認。対象・評価時点の違う研究の効果量を同一系列として結ばない。');
}
await deck.writeFile({fileName:`${out}/ai-guide.pptx`});
await writeFile(`${out}/sources.md`, `# PPTXの出典と分析上の区別\n\n${research.scope}\n\n${references.map(r=>`- [${r.id}] [${r.title}](${r.url})\n  ${r.detail}`).join('\n')}\n\n## 図表の条件\n\n${adoptionNote}\n\n${gapNote}\n\n${effectNote}\n\n${research.limitation}\n\n${research.proposal}\n\n保持テスト57.5%対68.5%は原典未照合のため不掲載。元レポート：[本文](../../references/deep-research-report.md)。\n`);
console.log(`Research deck: 5 main slides + 1 reference appendix generated in ${out}`);
