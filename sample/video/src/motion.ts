// Deterministic motion: no timers, randomness, or perpetual decorative loops.
export const clamp=(v:number)=>Math.max(0,Math.min(1,v));
export const linear=(f:number,at:number,duration:number)=>clamp((f-at)/duration);
export const move=(f:number,at:number,duration=24)=>{
  const t=linear(f,at,duration);
  return t*t*(3-2*t);
};
export const mix=(a:number,b:number,t:number)=>a+(b-a)*t;
export const show=(f:number,at:number,duration=14)=>move(f,at,duration);
export const pulse=(f:number,at:number,duration=35)=>Math.sin(Math.PI*linear(f,at,duration));
export function route(points:readonly (readonly [number,number])[],p:number):[number,number] {
  const lengths=points.slice(1).map((q,i)=>Math.hypot(q[0]-points[i][0],q[1]-points[i][1]));
  let remaining=clamp(p)*lengths.reduce((a,b)=>a+b,0);
  for(let i=0;i<lengths.length;i++) {
    if(remaining<=lengths[i])return [mix(points[i][0],points[i+1][0],remaining/lengths[i]),mix(points[i][1],points[i+1][1],remaining/lengths[i])];
    remaining-=lengths[i];
  }
  return [...points.at(-1)!];
}
export const captions=[
  [{at:0,text:'2023・2024・2025年の、別々の回答学生を比較する'}, {at:66,text:'各年の標本構成に差がある。個人の追跡ではない'}, {at:140,text:'利用経験の拡大を、学習効果の証明とは扱わない'}, {at:194,text:'次に、検証の知識と学習成果を検討する'}],
  [{at:0,text:'ファクトチェックと引用は、それぞれ独立した設問'}, {at:74,text:'「方法を知らない」と回答した割合を示している'}, {at:142,text:'測っているのは、知識の自己認識'}, {at:194,text:'実技試験による技能の測定とは区別する'}],
  [{at:0,text:'同じ実験で、一般支援と制約付き支援を比較する'}, {at:70,text:'AIを使える練習では、両群の得点が改善'}, {at:156,text:'ここで、AIを使えない試験へ評価条件を切り替える'}, {at:222,text:'Base群の試験結果は、対照群を下回った'}, {at:294,text:'Tutor群の試験結果も、有意な改善を示さなかった'}, {at:356,text:'AI使用中の成果と、本人の独立遂行は別に測る'}],
  [{at:0,text:'以下は元レポートの統合解釈を表す模式図'}, {at:65,text:'解答の代行が、思考・想起・練習を置き換える危険'}, {at:133,text:'ヒント・質問・反論は、自己説明と比較・修正を支える'}, {at:213,text:'認知活動が学習者に残るかを確認する'}, {at:286,text:'結果は支援設計と対象によって異なり、効果を保証しない'}],
  [{at:0,text:'01 まず、自分で目的・仮説・初稿を用意する'}, {at:65,text:'02 AIにはヒント・反論・比較案を求める'}, {at:159,text:'03 原典で照合し、04 自分で修正・統合する'}, {at:251,text:'05 AIを閉じ、自分の言葉で説明・再現する'}, {at:315,text:'06 授業の指定に沿って、利用の範囲を開示する'}],
  [{at:0,text:'作業中・提出前・後日で、確認する対象を分ける'}, {at:58,text:'効率と品質だけでなく、AIなしの説明・類題も記録する'}, {at:118,text:'AI利用中の成果と、AIを外した本人の能力を両方測る'}],
] as const;
