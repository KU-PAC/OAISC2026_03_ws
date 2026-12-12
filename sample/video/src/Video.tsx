import { useEffect, useState, type ReactNode } from 'react';
import { AbsoluteFill, Composition, Sequence, useCurrentFrame, delayRender, continueRender } from 'remotion';
import { colors as c, fontFamily } from '@ai-guide/shared/tokens';
import { adoption } from '@ai-guide/shared/content';
import { research, videoConfig as config, knowledgeGap, effects } from '@ai-guide/shared/research';
import { captions, clamp, linear, move, mix, show, pulse, route } from './motion';
import '@fontsource/noto-sans-jp/400.css';
import '@fontsource/noto-sans-jp/700.css';

const sources=[
  '［1, 2］全国大学生協連・第60回／第61回概要報告。各年30大学生協。標本構成に差。個人の追跡ではない。',
  '［3］仙台大学AI教育研究チーム（2025）pp.56・59。AI利用の大学・大学院生 n=1,148。Web調査・自己申告。',
  '［4］Bastani et al.（2025）, PNAS, Table 1。トルコ・高校数学。無作為化比較試験。大学生へ直接一般化しない。',
  '［4, 5］と元レポートの統合解釈。経路は定性的な模式図であり、効果量・発生確率を表すものではない。',
  '元レポートの統合提案。確立した固有の学習法ではない。授業のルール・入力情報・指定された利用開示を確認する。',
  '元レポート「成果を測る評価指標」を再構成。個人の振り返りは、AIの因果効果を証明する実験ではない。',
];
function Txt({x,y,children,size=30,bold=false,color=c.primary,anchor='start',opacity=1}: {x:number;y:number;children:ReactNode;size?:number;bold?:boolean;color?:string;anchor?:'start'|'middle'|'end';opacity?:number}) {
  return <text x={x} y={y} fontSize={size} fontWeight={bold?700:400} fill={color} textAnchor={anchor} opacity={opacity}>{children}</text>;
}
function Lines({x,y,lines,size=30,bold=false,color=c.primary,gap=1.6}: {x:number;y:number;lines:readonly string[];size?:number;bold?:boolean;color?:string;gap?:number}) {
  return <text x={x} y={y} fontSize={size} fontWeight={bold?700:400} fill={color}>{lines.map((t,i)=><tspan key={t} x={x} dy={i?size*gap:0}>{t}</tspan>)}</text>;
}
function Reveal({f,at,children,dx=0}: {f:number;at:number;children:ReactNode;dx?:number}) {
  const p=show(f,at,18);return <g opacity={p} transform={`translate(${dx*(1-p)},${12*(1-p)})`}>{children}</g>;
}
function Trace({d,p,color=c.accent,width=3,base=true,dashed=false}: {d:string;p:number;color?:string;width?:number;base?:boolean;dashed?:boolean}) {
  return <g>{base&&<path d={d} fill="none" stroke={c.border} strokeWidth={width} strokeDasharray={dashed?'8 8':undefined}/>}<path d={d} pathLength={1} fill="none" stroke={color} strokeWidth={width} strokeDasharray="1" strokeDashoffset={1-clamp(p)}/></g>;
}
function Dot({points,p,visible=true}: {points:readonly (readonly [number,number])[];p:number;visible?:boolean}) {
  const [x,y]=route(points,p);return <g opacity={visible?1:0}><circle cx={x} cy={y} r={10} fill="#fff" stroke={c.accent} strokeWidth={3}/><circle cx={x} cy={y} r={4} fill={c.primary}/></g>;
}
function Paper({x,y,w=230,h=158,title='初稿',lines=['目的・仮説','自分の考え'],rotation=0,opacity=1}: {x:number;y:number;w?:number;h?:number;title?:string;lines?:readonly string[];rotation?:number;opacity?:number}) {
  return <g transform={`translate(${x},${y}) rotate(${rotation},${w/2},${h/2})`} opacity={opacity}>
    <path d={`M0 0H${w-25}L${w} 25V${h}H0Z`} fill="#fff" stroke={c.primary} strokeWidth={2}/><path d={`M${w-25} 0V25H${w}`} fill={c.surface} stroke={c.primary} strokeWidth={2}/>
    <Txt x={20} y={35} size={22} color={c.secondary}>{title}</Txt><path d={`M20 52H${w-20}`} stroke={c.border}/><Lines x={20} y={86} size={28} bold lines={lines} gap={1.5}/>
  </g>;
}
function Caption({index,f}: {index:number;f:number}) {
  const beats=captions[index];let current=0;beats.forEach((b,i)=>{if(f>=b.at)current=i;});
  const beat=beats[current],p=show(f,beat.at,12);
  return <g opacity={p} transform={`translate(0,${8*(1-p)})`}><rect x={0} y={547} width={1744} height={53} fill={c.surface}/><rect x={0} y={547} width={5} height={53} fill={c.accent}/><Txt x={24} y={582} size={29} bold>{beat.text}</Txt></g>;
}

// 0–8s: successive observations, a travelling comparison cursor, then a research question.
function AdoptionMotion({f}: {f:number}) {
  const active=Math.min(2,Math.floor(Math.max(0,f-18)/54));
  const cursor=mix(240,860,move(f,28,144));
  return <>
    {[0,50,100].map(v=><g key={v}><line x1={85} x2={1020} y1={450-v*3.6} y2={450-v*3.6} stroke={c.border}/><Txt x={65} y={458-v*3.6} size={23} color={c.secondary} anchor="end">{v}</Txt></g>)}
    <Txt x={1020} y={28} size={24} color={c.secondary} anchor="end">利用経験率（%） / 調査年</Txt>
    {adoption.map((d,i)=>{
      const p=move(f,12+i*49,36),x=170+i*310,y=450-d.value*3.6;
      return <g key={d.year}>
        <rect x={x} y={450-d.value*3.6*p} width={140} height={d.value*3.6*p} fill={i===active?c.primary:c.secondary} opacity={i<active?.65:1}/>
        <Txt x={x+70} y={y-18} size={49} bold anchor="middle" opacity={show(f,48+i*49,16)}>{d.value}</Txt>
        <Txt x={x+70} y={496} size={31} color={c.secondary} anchor="middle">{d.year}年</Txt>
      </g>;
    })}
    <path d="M240 521H860" stroke={c.border} strokeWidth={2}/><path d={`M${cursor-12} 512L${cursor} 500L${cursor+12} 512`} fill={c.accent}/>
    <Trace d="M240 40H860" p={move(f,145,53)} width={2.5}/>
    <g opacity={show(f,175)}><line x1={1100} x2={1100} y1={42} y2={505} stroke={c.border}/><Txt x={1160} y={80} size={26} color={c.secondary}>研究上の問い</Txt>
      <Lines x={1160} y={150} size={40} bold lines={['利用の拡大は、','能力形成につながるか。']}/>
      <rect x={1160} y={305} width={225} height={72} fill={c.surface}/><Txt x={1272} y={352} size={30} bold anchor="middle">利用経験</Txt>
      <rect x={1490} y={305} width={240} height={72} fill={c.surface}/><Txt x={1610} y={352} size={30} bold anchor="middle">学習成果</Txt>
      <Trace d="M1385 341H1490" p={move(f,188,27)} dashed width={2}/><Txt x={1438} y={324} size={31} color={c.accent} anchor="middle">?</Txt>
      <Trace d="M1160 249H1635" p={move(f,199,29)} width={3}/>
    </g>
    <Caption index={0} f={f}/>
  </>;
}
// 8–16s: reveal independent survey items and move the reading lens from results to measurement.
function GapMotion({f}: {f:number}) {
  const left=345,width=650;
  const focus=move(f,25,123),focusY=mix(155,359,focus);
  return <>
    {[0,50,100].map(v=><g key={v}><line x1={left+v/100*width} x2={left+v/100*width} y1={70} y2={433} stroke={c.border}/><Txt x={left+v/100*width} y={478} size={25} color={c.secondary} anchor="middle">{v}</Txt></g>)}
    <Txt x={1000} y={32} size={24} color={c.secondary} anchor="end">「方法を知らない」と回答（%）</Txt>
    {knowledgeGap.map((d,i)=>{
      const y=130+i*204,p=move(f,15+i*67,43);
      return <g key={d.label}>
        <Reveal f={f} at={i*67}><Lines x={15} y={145+i*204} lines={d.lines} size={28} gap={1.5}/></Reveal>
        <rect x={left} y={y} width={d.value/100*width*p} height={65} fill={c.primary}/>
        <Txt x={left+d.value/100*width+22} y={y+49} size={48} bold opacity={show(f,58+i*67)}>{d.value}</Txt>
      </g>;
    })}
    <g opacity={show(f,20)*(1-show(f,175))}><circle cx={310} cy={focusY+9} r={24} fill="none" stroke={c.accent} strokeWidth={3}/><line x1={326} x2={339} y1={focusY+27} y2={focusY+40} stroke={c.accent} strokeWidth={4}/></g>
    <line x1={1105} x2={1105} y1={38} y2={500} stroke={c.border}/>
    <Reveal f={f} at={8}><Txt x={1160} y={70} size={25} color={c.secondary}>対象：生成AIを利用する大学・大学院生</Txt><Txt x={1160} y={158} size={72} bold>n = 1,148</Txt></Reveal>
    <Reveal f={f} at={126}><Txt x={1160} y={260} size={37} bold>知識の自己認識</Txt><Trace d="M1160 285H1640" p={move(f,145,35)}/></Reveal>
    <Reveal f={f} at={173}><Txt x={1160} y={380} size={35} color={c.secondary}>技能の実測とは異なる</Txt><Trace d="M1375 302V338" p={move(f,186,23)} color={c.secondary} width={2}/><path d="M1365 313L1385 327M1385 313L1365 327" stroke={c.secondary} strokeWidth={2}/></Reveal>
    <Caption index={1} f={f}/>
  </>;
}
// 16–30s: keep axes fixed, retain practice ghosts, disconnect AI, then inspect exam uncertainty.
function ExperimentMotion({f}: {f:number}) {
  const x=(v:number)=>290+(v+15)/60*910,zero=x(0);
  const after=f>=202;
  const marker=mix(190,600,move(f,158,53));
  return <>
    <g><rect x={30} y={0} width={330} height={58} fill={after?c.surface:c.primary}/><Txt x={195} y={39} anchor="middle" size={26} bold color={after?c.secondary:'#fff'}>練習 / AI支援あり</Txt>
      <Trace d="M380 29H495" p={move(f,145,55)}/><path d="M485 20L497 29L485 38" fill="none" stroke={c.accent} strokeWidth={2}/>
      <rect x={515} y={0} width={345} height={58} fill={after?c.primary:c.surface}/><Txt x={687} y={39} anchor="middle" size={26} bold color={after?'#fff':c.secondary}>試験 / AI支援なし</Txt>
      <circle cx={marker} cy={74} r={6} fill={c.accent}/>
    </g>
    {[-10,0,10,20,30,40].map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1={100} y2={441} stroke={v===0?c.secondary:c.border} strokeWidth={v===0?2:1}/><Txt x={x(v)} y={482} size={24} anchor="middle" color={c.secondary}>{v>0?'+':''}{v}</Txt></g>)}
    {[0,1].map(i=>{
      const a=effects[i*2],b=effects[i*2+1],y=148+i*172;
      const entered=move(f,14+i*49,42),changed=move(f,204+i*58,43);
      const value=mix(a.value*entered,b.value,changed),stable=f>=56+i*49&&(changed===0||changed===1)&&!(f>=204&&changed===0);
      return <g key={a.tool}>
        <Txt x={25} y={y+41} size={31} bold>{a.tool}</Txt>
        {f>=204&&<g opacity={.38}><rect x={zero} y={y} width={x(a.value)-zero} height={61} fill="none" stroke={c.secondary} strokeWidth={1.6} strokeDasharray="6 5"/><Txt x={x(a.value)+14} y={y+40} size={29} color={c.secondary}>{`+${a.value.toFixed(1)}`}</Txt></g>}
        <rect x={Math.min(zero,x(value))} y={y} width={Math.abs(x(value)-zero)} height={61} fill={c.primary}/>
        {stable&&<Txt x={value>=0?x(value)+16:zero+16} y={y+44} size={40} bold>{`${value>0?'+':''}${value.toFixed(1)}`}</Txt>}
        {f>=204+i*58&&<Trace d={`M${x(a.value)} ${y-17}Q${(x(a.value)+x(b.value))/2} ${y-70} ${x(b.value)} ${y-17}`} p={changed} base={false} width={2.4}/>}
        <g opacity={show(f,321+i*23)}><line x1={x(b.value-1.96*b.se)} x2={x(b.value+1.96*b.se)} y1={y+81} y2={y+81} stroke={c.primary} strokeWidth={2.4}/><circle cx={x(b.value)} cy={y+81} r={5} fill="#fff" stroke={c.primary} strokeWidth={2}/></g>
      </g>;
    })}
    <Txt x={285} y={523} size={22} color={c.secondary}>対照群との差 / 得点（0〜1）×100のポイント</Txt>
    <line x1={1240} x2={1240} y1={0} y2={520} stroke={c.border}/>
    <Txt x={1290} y={35} size={24} color={c.secondary}>トルコ・高校数学 / 約1,000人</Txt>
    <Reveal f={f} at={50}><Lines x={1290} y={115} size={34} bold lines={after?['AIなしの試験では、','Base群が低下。','Tutor群も有意な','改善を示さなかった。']:['AIありの練習では、','両群の得点が改善。']}/></Reveal>
    <g opacity={1-show(f,155)}><Txt x={1290} y={342} size={25} color={c.secondary}>Base：一般的な支援</Txt><Lines x={1290} y={391} size={25} color={c.secondary} lines={['Tutor：教員の問題情報と','ヒント等の制約付き支援']}/></g>
    <Reveal f={f} at={324}><Lines x={1290} y={395} size={24} color={c.secondary} lines={['細線：近似95%信頼区間','Tutorの区間は0を含む。','有意差なしは、','同等性の証明ではない。']}/></Reveal>
    <g opacity={pulse(f,348,56)}><circle cx={zero} cy={401} r={30} fill="none" stroke={c.accent} strokeWidth={3}/></g>
    <Caption index={2} f={f}/>
  </>;
}
// 30–42s: route a task through a bypass versus self-explanation/comparison/revision.
function MechanismMotion({f}: {f:number}) {
  const top:[[number,number],...Array<[number,number]>]=[[205,230],[320,230],[400,110],[695,110],[760,210],[1320,210],[1400,110],[1715,110]];
  const bottom:[[number,number],...Array<[number,number]>]=[[205,230],[320,230],[400,340],[700,340],[850,340],[1055,340],[1260,340],[1430,340],[1710,340]];
  const pathTop='M205 230H320L400 110H695L760 210H1320L1400 110H1715';
  const pathBottom='M205 230H320L400 340H1710';
  const pTop=move(f,25,111),pBottom=move(f,107,142),compact=move(f,254,45);
  return <>
    <g transform={`translate(${mix(0,0,compact)},${mix(0,-12,compact)})`}>
      <Paper x={15} y={163} w={185} h={135} title="学習課題" lines={['考える対象']} opacity={show(f,0)}/>
      <Trace d={pathTop} p={pTop} width={3}/><Trace d={pathBottom} p={pBottom} width={3}/>
      <Reveal f={f} at={25}><rect x={400} y={58} width={295} height={104} fill={c.surface}/><Txt x={420} y={93} size={22} color={c.secondary}>代替</Txt><Txt x={420} y={139} size={31} bold>解答・文章の代行</Txt></Reveal>
      <Reveal f={f} at={64}><rect x={830} y={55} width={425} height={109} fill={c.surface} opacity={.55}/><Txt x={857} y={95} size={25} color={c.secondary}>学習者の活動</Txt><Txt x={857} y={139} size={31} color={c.secondary}>思考・想起・練習</Txt><Trace d="M852 122H1200" p={move(f,80,30)} base={false} color={c.secondary} width={2}/></Reveal>
      <Reveal f={f} at={110}><rect x={1400} y={57} width={344} height={108} fill={c.primary}/><Lines x={1420} y={101} size={29} bold color="#fff" lines={['独立遂行を損なう','可能性']}/></Reveal>
      <Reveal f={f} at={107}><rect x={400} y={287} width={295} height={108} fill={c.surface}/><Txt x={420} y={322} size={22} color={c.secondary}>補完</Txt><Txt x={420} y={369} size={28} bold>ヒント・質問・反論</Txt></Reveal>
      {['自己説明','比較','修正'].map((t,i)=>{
        const p=show(f,155+i*29),x=790+i*205;
        return <g key={t} opacity={p}><rect x={x} y={300} width={174} height={80} fill={c.surface} stroke={c.accent} strokeWidth={pulse(f,160+i*29,46)*2.5}/><Txt x={x+87} y={350} size={29} bold anchor="middle">{t}</Txt></g>;
      })}
      <Reveal f={f} at={230}><rect x={1430} y={287} width={314} height={108} fill={c.primary}/><Lines x={1450} y={330} size={29} bold color="#fff" lines={['理解・転移を支える','可能性']}/></Reveal>
      <Dot points={top} p={pTop} visible={f>25&&f<146}/><Dot points={bottom} p={pBottom} visible={f>107&&f<264}/>
    </g>
    <Reveal f={f} at={235}><path d="M0 433H1744" stroke={c.border}/><Txt x={0} y={474} size={28} bold>大学生での改善例［5］</Txt><Lines x={365} y={466} size={25} lines={['Kestin et al.：米国・大学物理194人。構造化チューターと対面授業を比較。','AI群の直後成績が改善。単一大学・2単元で、長期保持の結果ではない。']}/></Reveal>
    <Caption index={3} f={f}/>
  </>;
}
// 42–54s: a single document travels through self → AI → self, receives annotations, flips to independent explanation.
function MethodMotion({f}: {f:number}) {
  const toAI=move(f,30,65),toSelf=move(f,133,65),x=mix(105,715,toAI)+615*toSelf;
  const flip=move(f,256,35),face=Math.abs(Math.cos(flip*Math.PI)),back=flip>=.5;
  const active=f<70?0:f<164?1:2;
  const stationX=[0,610,1225],stationW=[500,500,519];
  const disabled=move(f,245,31);
  return <>
    {['自力：準備','AI：検討支援','自力：検証・修正・再現'].map((t,i)=><g key={t}><line x1={stationX[i]} x2={stationX[i]+stationW[i]} y1={22} y2={22} stroke={active===i?c.accent:c.border} strokeWidth={4}/><Txt x={stationX[i]+10} y={76} size={31} bold>{t}</Txt></g>)}
    <Trace d={`M230 270H${1125-100*disabled}M${1125+100*disabled} 270H1460`} p={move(f,25,180)} width={2}/>
    <g opacity={(1-disabled*.65)*(1-show(f,300))}>
      {['ヒント','反論','比較案'].map((t,i)=>{
        const p=move(f,74+i*19,32),yy=mix(118-i*16,165+i*15,p);
        return <g key={t} opacity={show(f,73+i*19)*(1-show(f,148,30))} transform={`translate(${mix(630+i*91,800+i*27,p)},${yy}) rotate(${mix((i-1)*5,0,p)})`}><rect x={0} y={0} width={146} height={65} fill={c.surface} stroke={c.accent}/><Txt x={73} y={43} size={28} bold anchor="middle">{t}</Txt></g>;
      })}
      <rect x={785} y={423} width={128} height={49} rx={24} fill={disabled>.5?c.border:c.primary}/><circle cx={mix(887,811,disabled)} cy={447} r={17} fill="#fff"/><Txt x={848} y={509} size={23} color={c.secondary} anchor="middle">AI支援 {disabled>.5?'OFF':'ON'}</Txt>
    </g>
    <g transform={`translate(${x+135},258) scale(${face},1) translate(${-x-135},-258)`}>
      <Paper x={x} y={165} w={270} h={188} title={back?'自力での再現':f<169?'自分の原稿':f<226?'原典で照合':'修正・統合'} lines={back?['自分の説明','理由・類題']:f<169?['目的・仮説','自分の初稿']:['根拠と主張','自分で採否を判断']} rotation={Math.sin(toAI*Math.PI)*-3+Math.sin(toSelf*Math.PI)*3}/>
    </g>
    <g opacity={1-show(f,260)}><Reveal f={f} at={180}><Paper x={1370} y={389} w={165} h={124} title="原典" lines={['原典照合']}/><Trace d="M1450 389V354" p={move(f,189,25)} width={3}/></Reveal></g>
    <g opacity={show(f,220)*(1-show(f,250))}><Trace d="M1360 223H1568M1360 263H1545M1360 304H1580" p={move(f,220,28)} base={false} width={3}/></g>
    <g opacity={show(f,252)}><path d="M1025 270H1225" stroke={c.border} strokeWidth={2} strokeDasharray="7 7"/><path d="M1120 253L1142 287M1142 253L1120 287" stroke={c.secondary} strokeWidth={3}/></g>
    <Reveal f={f} at={315}><rect x={0} y={461} width={1744} height={63} fill={c.surface}/><Txt x={20} y={502} size={25} bold>利用の記録</Txt><Txt x={235} y={502} size={25}>初稿 → 検討 → 原典照合 → 修正 → 再現 → 指定に沿う開示</Txt><Trace d="M1570 458V366" p={move(f,315,26)} width={2}/></Reveal>
    <Caption index={4} f={f}/>
  </>;
}
// 54–60s: follow the assessment cursor and bring the final independent explanation into the evaluation.
function EvaluationMotion({f}: {f:number}) {
  const xs=[0,594,1188],names=['効率','成果物の品質','AIなしの独立遂行'],whens=['取り組み中','提出前','直後・翌日・1週間後'];
  const at=[0,35,72];const marker=mix(200,1440,move(f,5,93));
  const p=move(f,115,26);
  return <>
    <Trace d="M200 25H1440" p={move(f,5,93)} width={2}/><circle cx={marker} cy={25} r={7} fill={c.accent}/>
    {names.map((n,i)=><g key={n} transform={`translate(${xs[i]},0)`} opacity={show(f,at[i])}>
      <Txt x={0} y={85} size={25} color={c.secondary}>{whens[i]}</Txt><Txt x={0} y={148} size={38} bold>{n}</Txt>
      {i===0&&<g><circle cx={110} cy={264} r={65} fill="none" stroke={c.border} strokeWidth={5}/><path d="M110 178V196M88 178H132" stroke={c.primary} strokeWidth={4}/><circle cx={110} cy={264} r={5} fill={c.primary}/><g transform={`rotate(${mix(-90,182,move(f,10,48))},110,264)`}><path d="M110 264V212" stroke={c.primary} strokeWidth={4}/></g><Txt x={0} y={390} size={27}>調査・作成・検証の時間</Txt></g>}
      {i===1&&<g>{['ルーブリック','検証済み引用'].map((t,j)=><g key={t}><rect x={0} y={208+j*69} width={35} height={35} fill="none" stroke={c.border} strokeWidth={2}/><Trace d={`M7 ${225+j*69}L16 ${234+j*69}L32 ${214+j*69}`} p={move(f,44+j*19,20)} base={false} color={c.primary} width={3}/><Txt x={56} y={236+j*69} size={29}>{t}</Txt></g>)}<Txt x={0} y={390} size={27}>根拠と評価基準を点検</Txt></g>}
      {i===2&&<g transform={`translate(0,${mix(-24,0,move(f,72,22))})`}><Paper x={5} y={189} w={270} h={150} title="自分の言葉で" lines={['理由・類題・転移']}/><Txt x={0} y={390} size={27}>AIを閉じて説明・再挑戦</Txt></g>}
    </g>)}
    <g opacity={p} transform={`translate(0,${30*(1-p)})`}><rect x={0} y={433} width={1744} height={92} fill={c.primary}/><Txt x={30} y={491} size={35} bold color="#fff">AI利用中の成果と、AIを外した本人の能力を両方測る。</Txt></g>
    <Caption index={5} f={f}/>
  </>;
}
const scenes=[AdoptionMotion,GapMotion,ExperimentMotion,MechanismMotion,MethodMotion,EvaluationMotion];
export function GuideVideo() {
  const frame=useCurrentFrame(),current=config.chapters.findIndex(ch=>frame>=ch.from&&frame<ch.to);
  const [handle]=useState(()=>delayRender('Waiting for bundled Japanese fonts'));
  useEffect(()=>{document.fonts.ready.then(()=>continueRender(handle));},[handle]);
  return <AbsoluteFill style={{fontFamily,background:'#fff',color:c.primary}}>
    <div style={{position:'absolute',left:88,right:88,top:42,display:'flex',justifyContent:'space-between',fontSize:24,color:c.secondary}}><strong>{research.title}</strong><span>調査・研究レビュー / 国内調査と海外の比較実験</span></div>
    <div style={{position:'absolute',left:88,right:88,top:100,height:1,background:c.border}}/>
    {config.chapters.map((ch,i)=>{
      const f=frame-ch.from,enter=show(f,0,16),leave=move(f,ch.to-ch.from,16),Scene=scenes[i];
      return <Sequence key={ch.label} from={ch.from} durationInFrames={ch.to-ch.from+(i<5?16:0)}><AbsoluteFill style={{opacity:enter*(1-leave)}}>
        <div style={{position:'absolute',left:88,top:131,fontSize:23,color:c.secondary,display:'flex',gap:18,alignItems:'center'}}><span style={{width:34,height:3,background:c.accent}}/>{String(i+1).padStart(2,'0')} / {ch.label}</div>
        <h1 style={{position:'absolute',left:88,right:88,top:169,margin:0,fontSize:52,lineHeight:1.5,letterSpacing:-1.3}}>{ch.title}</h1>
        <svg width={1744} height={600} viewBox="0 0 1744 600" style={{position:'absolute',left:88,top:290,overflow:'hidden',transform:`translateX(${(1-enter)*34-leave*34}px)`}}><Scene f={f}/></svg>
        <div style={{position:'absolute',left:88,right:88,top:1005,fontSize:22,lineHeight:1.6,color:c.secondary}}>{sources[i]}</div>
      </AbsoluteFill></Sequence>;
    })}
    <div style={{position:'absolute',left:88,right:88,top:931,display:'flex',gap:27}}>{config.chapters.map((b,i)=><div key={b.label} style={{flex:1}}><div style={{height:3,background:c.border,marginBottom:12}}><div style={{height:3,width:`${linear(frame,b.from,b.to-b.from-1)*100}%`,background:c.accent}}/></div><span style={{fontSize:23,color:i===current?c.primary:c.secondary,fontWeight:i===current?700:400}}>{b.label}</span></div>)}</div>
  </AbsoluteFill>;
}
export const VideoRoot=()=> <Composition id="StudentAIGuide" component={GuideVideo} durationInFrames={config.frames} fps={config.fps} width={1920} height={1080}/>;
