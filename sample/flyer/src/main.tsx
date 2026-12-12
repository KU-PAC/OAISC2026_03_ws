import { type CSSProperties } from 'react';
import { createRoot } from 'react-dom/client';
import { guide, steps } from '@ai-guide/shared/content';
import { research, mechanisms, positiveStudy, references } from '@ai-guide/shared/research';
import { AdoptionFigure, GapFigure, EffectFigure } from '@ai-guide/shared/figures';
import { cssVariables } from '@ai-guide/shared/tokens';
import '@ai-guide/shared/base.css';
import './style.css';

function Heading({number, title, aside}: {number:string;title:string;aside:string}) {
  return <div className="section-heading"><h2><span>{number}</span>{title}</h2><small>{aside}</small></div>;
}
function Flyer() {
  return <div className="preview" style={cssVariables as CSSProperties}>
    <div className="toolbar"><span>A4研究ブリーフ / 210 × 297mm</span><button onClick={()=>window.print()}>印刷する</button></div>
    <article className="sheet" aria-label="A4研究ブリーフ">
      <header className="paper-header"><div className="paper-kicker"><span>調査・研究レビュー</span><span>大学生の生成AI利活用 / 2026.12</span></div><h1>{research.title}</h1><p className="paper-subtitle">{research.subtitle}</p><p className="abstract"><strong>目的</strong> 普及・検証知識と実験研究を整理し、成果物とAIなしの独立遂行を分けて評価する。</p></header>
      <main className="paper-main">
        <section><Heading number="1" title="普及の拡大と、検証・引用知識の課題" aside="観察・自己申告データ"/>
          <div className="figure-pair">
            <figure><h3>利用経験率の推移［1, 2］</h3><AdoptionFigure/></figure>
            <figure><h3>AI利用者の知識の自己申告［3］</h3><GapFigure/></figure>
          </div><p className="paired-caption">［1,2］各年30大学生協。n=11,590（2024）、13,277（2025）。反復横断調査・標本構成に差。<br/>［3］AI利用の大学・大学院生 n=1,148（2025）。Web調査・自己申告。各設問は独立。</p>
        </section>
        <section><Heading number="2" title="即時成績と、AIなしの独立遂行は異なる" aside="海外RCT：対象と評価時点を明示"/>
          <div className="study-grid">
            <figure className="effect-figure"><h3>高校数学RCT：対照群との差［4］</h3><EffectFigure compact/><figcaption>トルコ・高校生約1,000人。得点（0〜1）×100のポイント。点＝推定効果、線＝近似95%CI（係数±1.96×SE）。Base＝一般支援、Tutor＝ヒント等の制約付き支援。</figcaption></figure>
            <div className="study-reading"><h3>結果の解釈</h3><p>AIありの練習では両群が改善。一方、AIなしの試験ではBase群が低下し、Tutor群も有意な改善を示さなかった。</p><div className="contrast-study"><h3>大学生での改善例［5］</h3><p>構造化AIチューターは対面授業との比較で直後の成績が改善。{positiveStudy.population}。単一大学・2単元であり、長期保持を示す結果ではない。</p></div></div>
          </div>
          <p className="interpretation">含意：利用の有無だけでなく、支援設計と評価時点を区別する。高校生の結果を日本の大学生へ直接一般化しない。</p>
        </section>
        <div className="lower-grid">
          <section><Heading number="3" title="認知活動の代替と補完" aside="統合解釈"/>
            <table className="mechanism-table"><thead><tr><th>観点</th><th>代替</th><th>補完</th></tr></thead><tbody>
              <tr><th>AIへの委任</th><td>{mechanisms[0].input}</td><td>{mechanisms[1].input}</td></tr>
              <tr><th>学習者の活動</th><td>{mechanisms[0].process}</td><td>{mechanisms[1].process}</td></tr>
              <tr><th>独立遂行への含意</th><td>{mechanisms[0].outcome}</td><td>理解・転移を支える<span className="keep-word">可能性</span></td></tr>
            </tbody></table><p className="figure-note">元レポートの機序モデルを比較表に再構成。効果量や発生確率を示さず、補完型の効果も保証しない。</p>
          </section>
          <section><Heading number="4" title="実践モデルと評価設計" aside="統合提案"/>
            <ol className="method-flow">{steps.map(s=><li key={s.id}><span>0{s.id}</span><strong>{s.title}</strong></li>)}</ol>
            <dl className="evaluation-mini"><div><dt>効率</dt><dd>調査・作成・検証の時間</dd></div><div><dt>品質</dt><dd>ルーブリック・検証済み引用</dd></div><div><dt>独立遂行</dt><dd>AIなしの説明・類題・転移</dd></div></dl>
            <p className="figure-note">直後・翌日・1週間後にも確認。Human–AI sandwich は元レポートの提案であり、確立した固有の学習法ではない。</p>
          </section>
        </div>
      </main>
      <footer className="paper-footer"><p className="conclusion">結論：AI利用中の成果と、AIを外した本人の能力を分けて測る。</p><div className="brief-references">{references.map(r=><p key={r.id}><a href={r.url}>[{r.id}] {r.short}</a></p>)}</div><p className="provenance">原稿：提供レポートを再構成。原典確認日 {guide.checkedAt}。自己記録は因果効果の証明ではない。授業のルール・入力情報・指定された利用開示を確認する。</p></footer>
    </article>
  </div>;
}
document.title=`${research.title}｜A4研究ブリーフ`;
createRoot(document.getElementById('root')!).render(<Flyer/>);
