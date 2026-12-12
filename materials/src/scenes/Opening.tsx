import { motion } from "motion/react";
import type { SceneProps } from "../engine/types";
import { Count, Focus, Note, Reveal, Slide } from "../components/Slide";

export function Title({ step }: SceneProps) {
  return (
    <article className="cover">
      <div className="cover-copy">
        <div className="cover-kicker">OAI SC 第2回ワークショップ</div>
        <h1>
          AIと作る
          <br />
          <span>Webデザイン入門</span>
        </h1>
        <p className="cover-sub">Webの仕組みを理解し、設計を言葉にする。</p>
        <Reveal show={step >= 1}>
          <p className="cover-description">
            制作の目的と要件を整理し、AIに実装を委任する。
            <br />
            表示された成果物を評価し、改善まで取り組みます。
          </p>
        </Reveal>
        <div className="cover-topics">
          <span>技術の理解</span>
          <b>／</b>
          <span>デザイン設計</span>
          <b>／</b>
          <span>制作と改善</span>
        </div>
      </div>
      <div
        className="cover-art"
        aria-label="設計情報から実装されるWebサイトの図"
      >
        <div className="art-grid" />
        <motion.div layoutId="design-document" className="art-document">
          <div className="art-file">design.md</div>
          <div className="art-document-title">制作の設計</div>
          {["目的とユーザー", "情報の優先順位", "見た目と動作", "完成条件"].map(
            (t, i) => (
              <div key={t} className="art-doc-row">
                <span>0{i + 1}</span>
                {t}
              </div>
            ),
          )}
        </motion.div>
        <svg
          className="cover-connector"
          viewBox="0 0 660 650"
          aria-hidden="true"
        >
          <motion.path
            d="M240 270H440V355"
            initial={{ pathLength: 0 }}
            animate={{ pathLength: step >= 1 ? 1 : 0.25 }}
            transition={{ duration: 0.7 }}
          />
          <circle cx="440" cy="355" r="7" />
        </svg>
        <motion.div
          className="art-site"
          animate={{ y: step >= 1 ? 0 : 24, opacity: step >= 1 ? 1 : 0.6 }}
        >
          <div className="art-site-nav">
            <b>学生向けイベント</b>
            <span>概要　プログラム</span>
          </div>
          <div className="art-site-hero">
            <span>制作例</span>
            <h2>
              AIとWeb制作を
              <br />
              体験する
            </h2>
            <div className="art-site-button">開催概要を見る</div>
          </div>
          <div className="art-site-cards">
            <i />
            <i />
            <i />
          </div>
        </motion.div>
        <div className="cover-art-caption">設計情報 → 実装 → 確認・改善</div>
      </div>
    </article>
  );
}

export function Goals({ step }: SceneProps) {
  const goals = [
    ["設計書を作る", "自分の制作目的を、design.mdにまとめる。"],
    ["Webサイトを動かす", "設計をもとにAIへ実装を依頼し、ローカルで表示する。"],
    ["一度は改善する", "目的と表示を照合し、具体的な修正を指示する。"],
  ];
  return (
    <Slide
      title="今日の到達点"
      lead="コードの暗記よりも、仕組みを理解し、制作物を判断することを重視します。"
    >
      <div className="goals">
        <div className="goal-count">
          <Count value={step + 1} />
          <span> / 3</span>
          <p>制作で実践すること</p>
        </div>
        <div className="goal-list">
          {goals.map(([t, d], i) => (
            <Focus key={t} active={i <= step}>
              <div className="goal-row">
                <span className="goal-number">0{i + 1}</span>
                <div>
                  <h2>{t}</h2>
                  <p>{d}</p>
                </div>
                <span className="goal-check">{i <= step ? "✓" : "—"}</span>
              </div>
            </Focus>
          ))}
        </div>
      </div>
      <Note>
        初めて参加する方も対象です。サンプルのクローンから、操作を一つずつ確認します。
      </Note>
    </Slide>
  );
}

export function Roadmap({ step }: SceneProps) {
  const parts = [
    ["Webの仕組み", "通信・描画・3つの言語", 12],
    ["開発の流れ", "準備・実装・確認・ビルド", 13],
    ["設計とデザイン", "design.md・情報設計", 15],
    ["作例と制作方法", "4媒体・ChatGPT Sites・PPTX", 8],
    ["制作実習", "クローン・設計・実装・改善", 32],
  ] as const;
  return (
    <Slide
      title="講義で理解し、制作で確かめる"
      lead="前半で判断のための知識を整理し、後半で自分のWebサイトを制作します。"
    >
      <div className="agenda">
        {parts.map(([title, detail, minutes], i) => (
          <div className="agenda-row" key={title}>
            <span className="agenda-number">0{i + 1}</span>
            <div>
              <h2>{title}</h2>
              <p>{detail}</p>
            </div>
            <div className="agenda-track">
              <motion.div
                animate={{
                  width: step >= 1 ? `${(minutes / 32) * 100}%` : "0%",
                }}
                transition={{ duration: 0.6, delay: i * 0.08 }}
              />
            </div>
            <Reveal show={step >= 1}>
              <span className="agenda-minutes">{minutes}分</span>
            </Reveal>
          </div>
        ))}
      </div>
      <Note>
        {step === 0
          ? "順番は、Webの仕組み → 開発環境 → 設計 → 応用 → 制作実習。"
          : "90分で実施する場合の配分例。導入5分・共有5分を含めて90分。開催時間は未確定です。"}
      </Note>
    </Slide>
  );
}
