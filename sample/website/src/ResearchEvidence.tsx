import { GapFigure, EffectFigure } from '@ai-guide/shared/figures';
import { research, gapNote, effectNote, positiveStudy, mechanisms, evidenceLevels } from '@ai-guide/shared/research';

export function ResearchEvidence() {
  return <>
    <section className="section research-section" id="skills"><div className="container"><div className="section-heading"><p className="eyebrow">検証・引用の知識</p><h2>利用経験と、適切に使う能力を分けて捉える。</h2><p className="section-lead">普及を把握する調査に加え、出力の正しさを確かめ、利用を説明する知識にも注目します。</p></div>
      <div className="research-grid"><figure className="research-figure"><h3>方法を「知らない」と回答した割合［3］</h3><div className="plot-scroll" tabIndex={0} aria-label="検証・引用知識のグラフ。狭い画面では横にスクロールできます"><GapFigure/></div><figcaption>{gapNote}</figcaption></figure><div className="research-copy"><h3>自己申告が示す教育上の課題</h3><p>この調査が測っているのは、検証・引用の知識の自己認識です。技能テストによる合否や、AIの学習効果を測定したものではありません。</p><p>出典確認・引用・開示を、課題に取り組む過程と評価の対象に組み込むことが課題となります。</p><a href="#sources">原報告と確認箇所を見る</a></div></div>
    </div></section>
    <section className="section evidence" id="learning"><div className="container"><div className="section-heading"><p className="eyebrow">実験研究の結果</p><h2>即時成績の改善は、独立遂行を保証しない。</h2><p className="section-lead">同じ実験でも、AIを使える練習と、AIを外した試験では異なる結果が得られています。測定対象と評価時点を分けて読みます。</p></div>
      <div className="research-grid"><figure className="research-figure"><h3>高校数学RCT：対照群との差［4］</h3><div className="plot-scroll" tabIndex={0} aria-label="AIありの練習とAIなしの試験の推定効果。狭い画面では横にスクロールできます"><EffectFigure/></div><figcaption>{effectNote} Baseは一般的支援、Tutorはヒント等の制約付き支援です。</figcaption></figure><div className="research-copy"><h3>AI使用中と使用後の評価</h3><p>AIありの練習では両群が改善しました。一方、AIなしの試験ではBase群が低下し、Tutor群も有意な改善を示しませんでした。有意差がないことは、同等性の証明ではありません。</p><div className="study-contrast"><span className="small-label">大学生での改善例［5］</span><h3>{positiveStudy.result}</h3><p>{positiveStudy.author}：{positiveStudy.population}。{positiveStudy.design}。{positiveStudy.limit}</p></div></div></div>
      <div className="table-scroll study-methods"><table><caption>研究デザインに応じて、言える範囲を区別する</caption><thead><tr><th>デザイン</th><th>測定するもの</th><th>解釈上の限界</th></tr></thead><tbody>{evidenceLevels.map(e=><tr key={e.design}><th scope="row">{e.design}</th><td>{e.observes}</td><td>{e.limit}</td></tr>)}</tbody></table></div><p className="evidence-note">{research.limitation} 元レポートにある45日後の保持テストの個別得点は、原典未照合のため再掲していません。</p>
    </div></section>
    <section className="section research-section" id="mechanism"><div className="container"><div className="section-heading"><p className="eyebrow">エビデンスの統合解釈</p><h2>認知活動を代替するか、補完するか。</h2><p className="section-lead">AIの利用有無だけでなく、思考・想起・自己説明が学習者に残るかを検討します。以下は元レポートの機序モデルを再構成した模式図です。</p></div>
      <div className="research-mechanism">{mechanisms.map(m=><div className="research-path" key={m.name}><h3>{m.name}</h3><div className="path-nodes"><div><span className="small-label">AIへの委任</span><strong>{m.input}</strong></div><span aria-hidden="true" className="path-arrow">→</span><div><span className="small-label">学習者の認知活動</span><strong>{m.process}</strong></div><span aria-hidden="true" className="path-arrow">→</span><div><span className="small-label">独立遂行への含意</span><strong>{m.outcome}</strong></div></div></div>)}</div><p className="note">矢印は定性的な解釈を示し、効果量や発生確率を表しません。補完型なら必ず向上するという保証でもありません。</p>
    </div></section>
  </>;
}
