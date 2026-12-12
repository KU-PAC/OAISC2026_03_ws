import React, { useState, type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { guide, steps, adoption, adoptionNote, useCases, checks, workedExample as example } from '@ai-guide/shared/content';
import { references } from '@ai-guide/shared/research';
import { ResearchEvidence } from './ResearchEvidence';
import { cssVariables } from '@ai-guide/shared/tokens';
import '@ai-guide/shared/base.css';
import report from '../../references/deep-research-report.md?raw';
import reportUrl from '../../references/deep-research-report.md?url';
import './style.css';

function SectionHeading({ label, title, children }: {label: string; title: string; children?: React.ReactNode}) {
  return <div className="section-heading"><p className="eyebrow">{label}</p><h2>{title}</h2>{children && <p className="section-lead">{children}</p>}</div>;
}
function Prompt({ name, prompt }: {name: string; prompt: string}) {
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState(false);
  async function copy() {
    try { await navigator.clipboard.writeText(prompt); setStatus('コピーしました'); setManual(false); }
    catch { setStatus('質問例を選択してコピーしてください'); setManual(true); }
  }
  return <div className="prompt"><p className="small-label">AIへの質問例</p><p>{prompt}</p><div className="copy-row"><button type="button" aria-label={`${name}の質問例をコピー`} onClick={copy}>質問例をコピー</button><span role="status">{status}</span></div>{manual && <textarea aria-label={`${name}の質問例を手動コピー`} readOnly value={prompt} onFocus={e=>e.currentTarget.select()} />}</div>;
}
function AdoptionChart() {
  return <figure className="chart"><div className="chart-heading"><span>生成AIの利用経験率</span><span className="chart-unit">% ／ 各調査年</span></div><svg viewBox="0 0 600 290" role="img" aria-label={adoption.map(d=>`${d.year}年 ${d.value}%`).join('、')}>
    {[0,50,100].map(v=><g key={v}><line x1="55" x2="580" y1={230-v*1.8} y2={230-v*1.8} stroke="var(--color-border)"/><text x="40" y={235-v*1.8} textAnchor="end" fill="var(--color-secondary)" fontSize="14">{v}</text></g>)}
    {adoption.map((d,i)=><g key={d.year}><rect x={95+i*170} y={230-d.value*1.8} width="92" height={d.value*1.8} fill={i===2?'var(--color-primary)':'var(--color-secondary)'}/><rect x={95+i*170} y={230-d.value*1.8} width="92" height="4" fill="var(--color-accent)"/><text x={141+i*170} y={216-d.value*1.8} textAnchor="middle" fill="var(--color-text)" fontSize="23" fontWeight="700">{d.value}</text><text x={141+i*170} y="265" textAnchor="middle" fill="var(--color-secondary)" fontSize="16">{d.year}年</text></g>)}
    </svg><figcaption>{adoptionNote} <a href="#sources">出典を見る</a></figcaption></figure>;
}
function ExampleWalkthrough() {
  const [stage, setStage] = useState(0);
  const labels = ['初稿と指摘', '原典で照合', '修正と説明'];
  return <section className="section example-section" id="example"><div className="container">
    <SectionHeading label="実例で見る" title="その結論、根拠はありますか。">同じ原稿を、対話・検証・修正の順に見てみましょう。原稿とAIの指摘は、説明用に構成した作例です。</SectionHeading>
    <div className="example-controls" role="group" aria-label="原稿の検討段階">{labels.map((name, i) => <button key={name} type="button" aria-pressed={stage === i} aria-controls="example-detail" onClick={() => setStage(i)}><span aria-hidden="true">{i + 1}</span>{name}</button>)}</div>
    <div className="example-grid">
      <div className="example-manuscript"><p className="small-label">自分のレポート / 初稿</p><p className="manuscript-premise">{example.premise}</p><p className={`manuscript-leap ${stage === 2 ? 'superseded' : ''}`}>{example.leap}</p>
        {stage === 2 ? <div className="example-revision"><p className="small-label">原典で確かめて修正</p><p>{example.after}</p></div> : <div className="inference-gap"><span>利用経験</span><span className="gap-link">根拠は？</span><span>学力の変化</span></div>}
      </div>
      <div className="example-detail" id="example-detail" aria-live="polite" aria-atomic="true">
        {stage === 0 && <><p className="small-label">自分からの依頼</p><p className="example-request">{example.prompt}</p><div className="example-response"><span className="small-label">AIの指摘例</span><p>{example.response}</p></div><p className="example-takeaway">指摘を受け取ったら、根拠を原典で確かめます。</p></>}
        {stage === 1 && <><p className="small-label">原典の確認項目</p><dl className="evidence-fields">{example.evidence.map(e => <div key={e.field}><dt>{e.field}</dt><dd>{e.value}</dd></div>)}</dl><p className="example-takeaway">{example.reason}</p><a href="#sources">原典と調査条件を見る</a></>}
        {stage === 2 && <><p className="small-label">修正した理由</p><p className="example-request">{example.reason}</p><div className="example-response"><span className="small-label">AIを閉じて確かめる</span><p>なぜ元の結論が言えないのか、自分の言葉で説明できますか。</p></div><p className="example-takeaway">利用経験のグラフは、上の「利用の広がり」で確認できます。</p></>}
      </div>
    </div>
  </div></section>;
}
function App() {
  return <div style={cssVariables as CSSProperties}>
    <a className="skip-link" href="#main">本文へ移動</a>
    <header className="header"><div className="header-inner"><a href="#top" className="brand"><span className="brand-mark" aria-hidden="true"><i/><i/><i/></span><span>生成AI利活用研究<small>{guide.title}</small></span></a><nav aria-label="ページ内ナビゲーション"><a href="#context">利用と学び</a><a href="#learning">研究結果</a><a href="#practice">6つの手順</a><a href="#cases">場面別の使い方</a><a href="#sources">出典</a></nav></div></header>
    <main id="main">
      <section className="hero" id="top"><div className="hero-inner"><div className="hero-copy"><p className="eyebrow">調査・研究レビュー</p><h1>大学生の生成AI利用と<br/>学習成果</h1><p className="hero-subtitle">{guide.subtitle}</p><p className="hero-description">生成AIの普及は、学生本人の能力形成につながるか。国内調査と海外RCTを整理し、AI利用中の成果とAIなしの独立遂行を分けて評価する。</p><a className="button" href="#practice">実践の6手順を見る</a><p className="hero-meta">学習 / レポート / 研究 / 就活</p></div>
      <div className="hero-diagram" aria-label="利用実態、学習効果、実践と評価の順に検討する"><div className="diagram-top"><span>本レビューの論理構成</span><span className="diagram-line"/></div>{[{title:'利用実態',detail:'国内調査：利用経験と検証知識'},{title:'学習効果',detail:'海外実験：支援設計と評価時点'},{title:'実践・評価',detail:'統合提案：認知活動と独立遂行'}].map((p,i)=><React.Fragment key={p.title}><div className={`phase phase-${i}`}><span className="phase-number">{String(i+1).padStart(2,'0')}</span><div><h2>{p.title}</h2><p>{p.detail}</p></div></div>{i<2 && <div className="phase-connector" aria-hidden="true">↓</div>}</React.Fragment>)}<p className="diagram-note">利用の普及・因果効果・実践提案を区別</p></div></div><div className="hero-bottom"><span>課題遂行と能力形成を分けて評価する。</span><span>研究レビュー</span></div></section>

      <section className="section" id="context"><div className="container"><SectionHeading label="国内の利用実態" title="生成AIの利用経験は急速に拡大している。">全国大学生協連の同系列調査では、利用経験率は2023年46.7%から2025年92.2%へ拡大しました。各年の標本構成が異なり、個人の追跡ではありません。</SectionHeading><div className="context-grid"><AdoptionChart/><div className="context-copy"><h3>普及を把握する調査と、<br/>効果を測る実験を区別する。</h3><p>利用経験、現在利用、習慣的な利用は異なる指標です。学習・レポート・研究・就活への応用が広がる一方、利用率だけでは知識の検証や学習成果を評価できません。</p><ul className="line-list"><li><strong>国内調査</strong><span>誰が、何に、どの程度使うか。</span></li><li><strong>実験研究</strong><span>どの条件で、何が変化するか。</span></li></ul></div></div></div></section>
      <ResearchEvidence/>

      <section className="section" id="practice"><div className="container"><SectionHeading label="実践提案" title="Human–AI sandwich：自力の思考を前後に置く。">AIの前に自分の考えを置き、出力を確かめて、自分で説明する。元レポートが提案する運用原則を、課題の進め方に落とし込みます。</SectionHeading><ol className="steps">{steps.map(s=><li key={s.id}><span className="step-number">{String(s.id).padStart(2,'0')}</span><h3>{s.title}</h3><p>{s.body}</p></li>)}</ol><p className="note proposal">{guide.proposal} 元レポートでは「Human–AI sandwich」と呼んでいます。</p></div></section>

      <div className="container supplementary"><details><summary>補足：論証点検の作例を開く</summary><ExampleWalkthrough/></details></div>

      <section className="section case-section" id="cases"><div className="container"><SectionHeading label="場面に合わせる" title="利用場面別の支援と確認事項">自分がすることと、AIに手伝ってもらうことを決める。以下の質問例は元レポートのプロンプトを短縮した作例です。対象の文章や事実メモを添えて使います。</SectionHeading><div className="cases">{useCases.map(c=><article className="case" key={c.id}><div className="case-heading"><span className="case-tag">{c.name}</span><h3>{c.role}</h3></div><p>{c.body}</p><p className="case-check"><strong>自分で確認</strong>{c.check}</p><Prompt name={c.name} prompt={c.prompt}/></article>)}</div></div></section>

      <section className="section" id="evaluate"><div className="container"><SectionHeading label="振り返る" title="時間・品質・自力での再現を記録する。">「早く終わった」だけで終えず、課題の評価基準と後日の自力確認も残します。これは自分の使い方を点検する記録で、因果効果を証明する実験ではありません。</SectionHeading><div className="table-scroll"><table><caption>次の課題で残す記録の例</caption><thead><tr><th scope="col">観点</th><th scope="col">記録すること</th><th scope="col">確かめるタイミング</th></tr></thead><tbody><tr><th scope="row">時間</th><td>調査・作成・検証にかかった時間</td><td>課題に取り組んでいる間</td></tr><tr><th scope="row">品質</th><td>授業の評価基準、根拠の妥当性、引用の確認</td><td>提出する前</td></tr><tr><th scope="row">自力での再現</th><td>AIなしの説明、類題、誤答した理由</td><td>直後・翌日・1週間後</td></tr></tbody></table></div><p className="note">時間をおいた再確認は元レポートの実践提案です。同じ基準で振り返り、改善したと感じた理由も記録しましょう。</p></div></section>

      <section className="section closing" id="check"><div className="container"><SectionHeading label="利用前・提出前に" title="生成AI利用の前提条件">所属大学・授業・指導教員のルールを確認し、使った範囲と、自分で確かめた範囲を説明できるようにします。</SectionHeading><div className="checks">{checks.map(c=><div key={c.title}><span className="check-icon" aria-hidden="true">✓</span><div><h3>{c.title}</h3><p>{c.body}</p></div></div>)}</div><div className="closing-action"><p>次の課題で試し、<br/>最後にAIを閉じて説明する。</p><a className="button button-light" href="#practice">6つの手順を見返す</a></div></div></section>
    </main>
    <footer id="sources"><div className="container"><div className="footer-head"><div><p className="eyebrow">資料と出典</p><h2>参考文献と資料</h2></div><span>原典確認日 {guide.checkedAt}</span></div><ol className="sources">{references.map(s=><li key={s.id}><a href={s.url} target="_blank" rel="noreferrer">[{s.id}] {s.title}</a><p>{s.detail}</p></li>)}</ol><p className="note">元レポートの論旨を再構成し、上記の原報告・論文で図表を照合しました。保持テスト57.5%対68.5%は原典未照合のため不掲載です。提供レポート記載の情報時点は2026年末で、原典確認日とは区別しています。</p><details className="report"><summary>元レポートを読む</summary><p>元レポートの引用記号は原文のままです。上記の確認済み原典とは区別してください。</p><a href={reportUrl} download="deep-research-report.md">元レポートをダウンロード</a><pre>{report}</pre></details><div className="downloads"><h3>手元で使う</h3><p>同じガイドを、配布・発表・上映に使える形式で用意しました。</p><video className="guide-video" controls preload="none" playsInline poster="./downloads/ai-guide-poster.png" aria-label="普及・検証技能・学習効果・実践と評価を追う60秒の研究要約"><source src="./downloads/ai-guide.mp4" type="video/mp4"/>動画を再生できない場合は、MP4をダウンロードしてください。</video><details className="video-notes"><summary>動画の内容と出典</summary><p>国内の普及と検証知識から、海外RCTでのAI使用中・使用後の評価へ進みます。認知活動の代替と補完を整理し、Human–AI sandwichと評価設計につなぐ60秒の研究要約です。</p><p>出典は上記の国内調査・海外論文。対象、研究デザイン、信頼区間と解釈の限界は、図表と添付説明文に記載しています。</p><a href="./downloads/video-description.md" download>動画の説明・出典をダウンロード</a></details><div><a href="./downloads/ai-guide.pdf" download>A4研究ブリーフ（PDF）</a><a href="./downloads/ai-guide.pptx" download>発表資料（PPTX）</a><a href="./downloads/ai-guide.mp4" download>60秒の研究要約（MP4）</a></div></div><div className="footer-bottom"><span>調査・研究レビュー</span><span>{guide.title}</span></div></div></footer>
  </div>;
}
document.title = guide.title;
createRoot(document.getElementById('root')!).render(<App/>);
