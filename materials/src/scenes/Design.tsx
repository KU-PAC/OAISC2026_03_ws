import { motion } from "motion/react";
import type { SceneProps } from "../engine/types";
import {
  Browser,
  Card,
  CheckList,
  Code,
  Flow,
  Focus,
  Note,
  Reveal,
  Slide,
} from "../components/Slide";

export function WhyDesign({ step }: SceneProps) {
  return (
    <Slide
      title="制作意図を、参照できる設計情報にする"
      lead="会話の中だけに要件を置くと、仕様が分散します。目的と判断基準をdesign.mdにまとめます。"
    >
      <div className="design-comparison">
        <div className="scattered">
          <span className="eyebrow">会話に散らばった要望</span>
          {[
            "学生向けの案内にしたい",
            "落ち着いた配色にしたい",
            "申込方法を分かりやすく",
            "スマートフォンにも対応",
          ].map((t, i) => (
            <motion.div
              key={t}
              className="chat-fragment"
              animate={{ x: step >= 1 ? 0 : [0, 36, 12, 50][i] }}
            >
              <span>{i % 2 ? "追加の要望" : "制作の相談"}</span>
              {t}
            </motion.div>
          ))}
        </div>
        <div className="design-transfer">→</div>
        <motion.div layoutId="design-document" className="design-document">
          <div className="document-header">
            <span>設計書</span>
            <code>design.md</code>
          </div>
          <h2>学生向けイベント紹介サイト</h2>
          {[
            ["目的", "参加を検討する学生の疑問を解消する"],
            ["内容", "概要・対象者・プログラム・申込方法"],
            ["見た目", "ネイビー基調、読みやすい文字と余白"],
            ["完成条件", "狭い画面でも内容と操作を確認できる"],
          ].map(([t, d], i) => (
            <Focus active={step >= 1 || i === 0} key={t}>
              <div className="document-row">
                <b>{t}</b>
                <p>{d}</p>
              </div>
            </Focus>
          ))}
        </motion.div>
      </div>
      <Note>
        設計書はAIへの入力であると同時に、人間が成果物を評価するときの基準です。
      </Note>
    </Slide>
  );
}

export function DesignContents({ step }: SceneProps) {
  const data = [
    ["目的・ユーザー", "誰の、どのような課題を解決するか。何をしてほしいか。"],
    ["コンテンツ", "掲載情報、優先順位、セクション構成、原稿。"],
    ["視覚表現", "配色、文字、レイアウト、余白、参考と避けたい表現。"],
    ["素材・動作", "画像の出典、ボタンの遷移先、開閉やアニメーション。"],
    ["制約・完成条件", "使用技術、対象範囲、画面幅、動作・ビルドの確認。"],
  ];
  return (
    <Slide
      title="design.mdには、実装と評価に必要なことを書く"
      lead="「雰囲気」だけでなく、掲載する内容・操作・確認できる条件を決めます。"
    >
      <div className="design-contents">
        {data.map(([title, d], i) => (
          <Focus
            key={title}
            active={i <= (step === 0 ? 1 : step === 1 ? 3 : 4)}
          >
            <div className="design-content-row">
              <span>0{i + 1}</span>
              <h2>{title}</h2>
              <p>{d}</p>
            </div>
          </Focus>
        ))}
      </div>
      <Note>
        不明な日時や申込先をAIに補わせず、「未定」や確認事項として残します。
      </Note>
    </Slide>
  );
}

export function DesignExample({ step }: SceneProps) {
  return (
    <Slide
      title="形容詞を、確認できる要件へ置き換える"
      lead="実装後に「できているか」を判断できる表現にします。以下は架空イベントの設計例です。"
    >
      <div className="requirements">
        <div className="requirement-head">
          <span>相談の段階</span>
          <span>design.mdに記す要件</span>
        </div>
        {[
          [
            "分かりやすいサイト",
            "初めて参加する学生が、対象者・内容・申込方法を確認できる。",
          ],
          [
            "落ち着いたデザイン",
            "背景は白、見出しはネイビー。強調色は主要ボタンに使う。",
          ],
          [
            "申込を目立たせたい",
            "概要の直後に申込方法を配置する。リンク先は確認後に設定する。",
          ],
          [
            "スマートフォンに対応",
            "幅390pxで横にはみ出さず、文字を拡大しても内容を読める。",
          ],
        ].map(([before, after], i) => (
          <Focus active={i <= step} key={before}>
            <div className="requirement-row">
              <div>{before}</div>
              <b>→</b>
              <p>{after}</p>
            </div>
          </Focus>
        ))}
      </div>
      <Note>
        未確定事項と完成条件を分けます。見た目だけではなく、内容と動作も条件に含めます。
      </Note>
    </Slide>
  );
}

export function Hierarchy({ step }: SceneProps) {
  return (
    <Slide
      title="情報の優先順位を、見た目に反映する"
      lead="視覚的階層とコントラストで、何から読めばよいか、どこを操作するかを伝えます。"
    >
      <div className="hierarchy-layout">
        <div className="hierarchy-example">
          <span className="example-label">説明用の架空イベント</span>
          <motion.div
            animate={{
              fontSize: step >= 1 ? 58 : 32,
              fontWeight: step >= 1 ? 700 : 400,
            }}
            className="hierarchy-title"
          >
            学生向けAIイベント
          </motion.div>
          <motion.p animate={{ fontSize: step >= 1 ? 29 : 32 }}>
            Web制作の仕組みを学び、
            <br />
            自分のサイトを作るワークショップ。
          </motion.p>
          <motion.div
            className="hierarchy-meta"
            animate={{ fontSize: step >= 1 ? 25 : 32 }}
          >
            対象：初めてWeb制作に取り組む学生
          </motion.div>
          <motion.div
            className="hierarchy-button"
            animate={{
              backgroundColor: step >= 2 ? "#0c2039" : "#eef2f6",
              color: step >= 2 ? "#ffffff" : "#0c2039",
            }}
          >
            開催概要を見る
          </motion.div>
        </div>
        <div className="explain-rows">
          {[
            [
              "読む順序を決める",
              "イベント名・内容・対象者・次の行動、という順に情報を整理する。",
            ],
            [
              "文字に差をつける",
              "見出しを大きくし、本文と補足の大きさ・太さを揃える。",
            ],
            [
              "操作を区別する",
              "主要ボタンは背景と十分に区別し、行動を表すラベルにする。",
            ],
          ].map(([t, d], i) => (
            <Focus active={i <= step} key={t}>
              <div>
                <h2>{t}</h2>
                <p>{d}</p>
              </div>
            </Focus>
          ))}
        </div>
      </div>
      <Note>
        すべてを強調すると優先順位が伝わりません。伝えたい情報と、取ってほしい行動を先に決めます。
      </Note>
    </Slide>
  );
}

export function Alignment({ step }: SceneProps) {
  return (
    <Slide
      title="近接・整列・反復で、関係を分かりやすくする"
      lead="関連する情報をまとめ、左端と余白を揃えると、内容のまとまりを読み取れます。"
    >
      <div className="alignment-layout">
        <div className="alignment-example">
          <div className="alignment-guides" />
          <div className="alignment-items">
            {[
              ["講義", "Webページが表示される仕組み"],
              ["設計", "目的と要件を設計書にまとめる"],
              ["制作", "AIと実装・確認・改善を進める"],
            ].map(([t, d], i) => (
              <motion.div
                key={t}
                animate={{
                  x: step >= 1 ? 0 : [45, 140, 5][i],
                  marginBottom: step >= 1 ? 26 : [60, 8, 36][i],
                  padding: step >= 2 ? 28 : 12,
                  backgroundColor: step >= 2 ? "#eef2f6" : "#ffffff",
                }}
                className="alignment-item"
              >
                <h2>{t}</h2>
                <p>{d}</p>
              </motion.div>
            ))}
          </div>
        </div>
        <div className="explain-rows">
          {[
            [
              "近接",
              "見出しとその説明を近づけ、異なるまとまりの間に余白を取る。",
            ],
            [
              "整列・グリッド",
              "文字の左端や列を揃える。画面幅に応じて列数を変える。",
            ],
            ["反復", "同じ役割の情報は、文字サイズ・背景・余白を共通にする。"],
          ].map(([t, d], i) => (
            <Focus active={i <= step} key={t}>
              <div>
                <h2>{t}</h2>
                <p>{d}</p>
              </div>
            </Focus>
          ))}
        </div>
      </div>
      <Note>
        余白は情報を分けるために使います。文字は適切な行間を取り、長い文章は行の長さも調整します。
      </Note>
    </Slide>
  );
}

export function Tokens({ step }: SceneProps) {
  const color = step >= 1 ? "#315e54" : "#0c2039";
  return (
    <Slide
      className="token-slide"
      title="共通の設定値を、デザイントークンとして管理する"
      lead="配色・文字・余白を共通の値にすると、複数の部品の見た目を揃えやすくなります。"
    >
      <div className="two-columns">
        <div>
          <Code label="CSS Variables：共通設定の例">{`:root {\n  --color-primary: ${color};\n  --color-background: #f5f7fa;\n  --space-unit: 8px;\n  --radius: 8px;\n}\nbutton {\n  background: var(--color-primary);\n}`}</Code>
          <p className="support-text">
            共通値と部品の使い方に、運用ルールを加えてデザインシステムとして管理する。
          </p>
        </div>
        <div className="token-preview">
          <div className="token-swatches">
            {[color, "#c9ae76", "#f5f7fa", "#14263d"].map((c, i) => (
              <motion.div key={i} animate={{ backgroundColor: c }}>
                <span>{["主要色", "強調色", "背景色", "文字色"][i]}</span>
              </motion.div>
            ))}
          </div>
          <Browser>
            <div className="token-site">
              <motion.div
                className="token-header"
                animate={{ backgroundColor: color }}
              >
                学生向けAIイベント
              </motion.div>
              <h2>Web制作の基本を学ぶ</h2>
              <p>共通の色を参照する部品に、変更が反映される。</p>
              <motion.div
                className="token-button"
                animate={{ backgroundColor: color }}
              >
                開催概要を見る
              </motion.div>
              <motion.div
                className="token-outline"
                animate={{ borderColor: color, color }}
              >
                プログラム
              </motion.div>
            </div>
          </Browser>
        </div>
      </div>
      <Note>
        {step === 0
          ? "例ではネイビーを主要色に設定。ヘッダーとボタンが同じ値を参照しています。"
          : "主要色だけを変更。共通値を参照する部品へ反映されます。媒体ごとの可読性は別に確認します。"}
      </Note>
    </Slide>
  );
}

export function Responsive({ step }: SceneProps) {
  return (
    <Slide
      title="画面幅と操作方法が変わっても、内容を届ける"
      lead="レスポンシブ対応とアクセシビリティは、完成時の確認項目です。"
    >
      <div className="responsive-layout">
        <div className="responsive-demo">
          <motion.div
            className={`responsive-device ${step >= 1 ? "phone" : ""}`}
            animate={{ width: step >= 1 ? 380 : 830 }}
          >
            <div className="responsive-toolbar">
              {step >= 1 ? "狭い画面の例" : "広い画面の例"}
            </div>
            <div className="responsive-content">
              <h2>イベントの案内</h2>
              <p>見出しと説明を読み、必要な情報に進みます。</p>
              <div className="responsive-cards">
                {["講義", "設計", "制作"].map((t) => (
                  <div key={t}>{t}</div>
                ))}
              </div>
              <span>開催概要を見る</span>
            </div>
          </motion.div>
        </div>
        <div className="responsive-checks">
          <h2>表示を確認する</h2>
          <CheckList
            items={[
              "狭い画面で列を組み替える",
              "文字の拡大で内容が欠けない",
              "文字と背景に十分な差がある",
            ]}
          />
          <Reveal show={step >= 2}>
            <h2>操作を確認する</h2>
            <CheckList
              items={[
                "キーボードでリンクやボタンに移動できる",
                "フォーカス位置が見える",
                "画像には内容に応じた代替テキストを付ける",
              ]}
            />
          </Reveal>
        </div>
      </div>
      <Note>
        この講義スライドは16:9固定キャンバスです。参加者が作るWebサイトでは画面幅に応じた配置を設計します。
      </Note>
    </Slide>
  );
}

export function Assets({ step }: SceneProps) {
  return (
    <Slide
      title="素材と事実を確認してから、実装に渡す"
      lead="原稿・画像・参考資料をまとめ、使える情報と未確定の情報を区別します。"
    >
      <div className="three-columns">
        {[
          [
            "原稿・事実",
            "references/",
            [
              "イベント名・対象者・説明を整理する",
              "未定の日時や場所は未定と記す",
              "申込先は確認したURLだけを使う",
            ],
          ],
          [
            "画像・ロゴ",
            "public/assets/",
            [
              "使用するファイルを配置する",
              "出典と利用条件を記録する",
              "不足時は仮素材と分かる形にする",
            ],
          ],
          [
            "参考・取扱い",
            "設計書に記録",
            [
              "参考にする配色や配置を説明する",
              "個人情報・機密情報を渡さない",
              "元の作品の利用条件を確認する",
            ],
          ],
        ].map(([t, tag, items], i) => (
          <Focus active={i <= step} key={String(t)}>
            <Card title={String(t)} tag={String(tag)}>
              <CheckList items={items as string[]} />
            </Card>
          </Focus>
        ))}
      </div>
      <Note>
        AIが不足情報を補っても、それを確認済みの事実として扱わないよう、設計書に明記します。
      </Note>
    </Slide>
  );
}

export function DesignLoop({ step }: SceneProps) {
  return (
    <Slide
      title="設計書と実装を、一緒に更新する"
      lead="画面を見て判断し、設計を変えた場合はdesign.mdにも反映します。"
    >
      <Flow
        step={step}
        items={[
          { title: "設計する", detail: "目的・情報・見た目・完成条件を決める" },
          { title: "実装する", detail: "設計と素材を参照してAIが制作する" },
          { title: "評価する", detail: "目的・表示・操作を人間が確かめる" },
          {
            title: "改善する",
            detail: "変更方針を決め、設計書と実装に反映する",
          },
        ]}
      />
      <div className="design-loop-line">
        <svg viewBox="0 0 1500 100" aria-hidden="true">
          <motion.path
            d="M1420 0v58H80V0m-12 15L80 0l12 15"
            animate={{ pathLength: step >= 3 ? 1 : 0 }}
            transition={{ duration: 0.6 }}
          />
        </svg>
        <Reveal show={step >= 3}>
          <p>変更した理由も残し、次の制作や修正で再利用する。</p>
        </Reveal>
      </div>
      <Note>
        設計書と実装が食い違ったら、どちらが正しい状態かを決めてから修正します。
      </Note>
    </Slide>
  );
}
