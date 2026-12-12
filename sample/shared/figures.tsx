import { adoption } from './content';
import { knowledgeGap, effects } from './research';
import { colors as c, fontFamily } from './tokens';

export function AdoptionFigure({ progress = 1 }: { progress?: number }) {
  return <svg viewBox="0 0 600 300" role="img" aria-label="生成AI利用経験率：2023年46.7%、2024年68.2%、2025年92.2%" style={{ fontFamily }}>
    {[0, 50, 100].map(v => <g key={v}><line x1="58" x2="574" y1={248-v*1.7} y2={248-v*1.7} stroke={c.border}/><text x="43" y={255-v*1.7} textAnchor="end" fontSize="20" fill={c.secondary}>{v}</text></g>)}
    {adoption.map((d,i) => <g key={d.year}><rect x={100+i*167} y={248-d.value*1.7*progress} width="85" height={d.value*1.7*progress} fill={i===2?c.primary:c.secondary}/><text x={142+i*167} y={232-d.value*1.7} textAnchor="middle" fill={c.primary} fontSize="30" fontWeight="700" opacity={progress}>{d.value}</text><text x={142+i*167} y="281" textAnchor="middle" fontSize="24" fill={c.secondary}>{d.year}</text></g>)}
    <text x="574" y="26" textAnchor="end" fontSize="19" fill={c.secondary}>利用経験率（%）</text>
  </svg>;
}
export function GapFigure({ progress = 1 }: { progress?: number }) {
  const left=225, width=315;
  return <svg viewBox="0 0 600 300" role="img" aria-label="AI利用者の自己申告：ファクトチェック方法を知らない60.9%、AI生成文の引用方法を知らない63.4%。各設問は独立" style={{ fontFamily }}>
    {[0,50,100].map(v => <g key={v}><line x1={left+v/100*width} x2={left+v/100*width} y1="42" y2="238" stroke={c.border}/><text x={left+v/100*width} y="270" textAnchor="middle" fontSize="20" fill={c.secondary}>{v}</text></g>)}
    {knowledgeGap.map((d,i) => <g key={d.label}><text x="8" y={83+i*115} fontSize="22" fill={c.text}>{d.lines.map((l,j)=><tspan key={l} x="8" dy={j?30:0}>{l}</tspan>)}</text><rect x={left} y={76+i*115} width={d.value/100*width*progress} height="37" fill={c.primary}/><text x={left+d.value/100*width+12} y={104+i*115} fontSize="29" fill={c.primary} fontWeight="700" opacity={progress}>{d.value}</text></g>)}
    <text x="540" y="24" textAnchor="end" fontSize="19" fill={c.secondary}>「知らない」と回答（%）</text>
  </svg>;
}
export function EffectFigure({ compact = false }: { compact?: boolean }) {
  const x=(v:number)=>220+(v+15)/60*400;
  const ys=compact?[50,100,180,230]:[58,118,203,263];
  return <svg viewBox={`0 0 740 ${compact?295:330}`} role="img" aria-label="高校数学RCTの対照群との差。GPT Base：AIあり練習プラス13.7ポイント、AIなし試験マイナス5.4。GPT Tutor：練習プラス36.1、試験マイナス0.4。線は近似95%信頼区間" style={{ fontFamily }}>
    {[-10,0,10,20,30,40].map(v=><g key={v}><line x1={x(v)} x2={x(v)} y1="25" y2={compact?251:284} stroke={v===0?c.secondary:c.border} strokeWidth={v===0?1.7:1} strokeDasharray={v===0?'4 4':undefined}/><text x={x(v)} y={compact?279:310} textAnchor="middle" fontSize="20" fill={c.secondary}>{v>0?'+':''}{v}</text></g>)}
    {effects.map((d,i)=><g key={d.short}><text x="0" y={ys[i]+7} fontSize={compact?21:22} fill={c.text}>{d.short}</text><line x1={x(d.value-1.96*d.se)} x2={x(d.value+1.96*d.se)} y1={ys[i]} y2={ys[i]} stroke={c.primary} strokeWidth="3"/><circle cx={x(d.value)} cy={ys[i]} r="6" fill={d.assisted?c.primary:'#fff'} stroke={c.primary} strokeWidth="2.5"/><text x="665" y={ys[i]+8} fontSize="25" fill={c.primary} fontWeight="700">{d.value>0?'+':''}{d.value.toFixed(1)}</text></g>)}
    <line x1="0" x2="730" y1={compact?140:157} y2={compact?140:157} stroke={c.border}/>
  </svg>;
}
