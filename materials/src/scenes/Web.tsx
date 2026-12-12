import { useEffect, useState } from "react";
import { motion } from "motion/react";
import type { SceneProps } from "../engine/types";
import {
  Browser,
  Card,
  Code,
  Focus,
  Note,
  Slide,
} from "../components/Slide";

export function WebRoles({ step }: SceneProps) {
  return (
    <Slide
      title="Webの画面は、役割の異なる技術で作る"
      lead="HTMLで意味と構造を定め、CSSで見た目を整え、JavaScriptで操作に応答します。"
    >
      <div className="three-columns role-columns">
        {[
          [
            "HTML",
            "情報の意味と構造",
            "<h1>イベントの案内</h1>",
            "見出し・文章・画像・リンク・ボタンを定義する。",
          ],
          [
            "CSS",
            "見た目と配置",
            "color: #0c2039;",
            "配色・文字・余白・レイアウト・アニメーションを指定する。",
          ],
          [
            "JavaScript",
            "動作と状態の更新",
            'detail.hidden = false;',
            "クリックに応答し、メニューや表示内容を変更する。",
          ],
        ].map(([name, title, code, detail], i) => (
          <Focus key={name} active={i <= step}>
            <div className={`role-card role-${i}`}>
              <span className="role-language">{name}</span>
              <h2>{title}</h2>
              <code>{code}</code>
              <p>{detail}</p>
            </div>
          </Focus>
        ))}
      </div>
      <Note>
        画像・SVG・動画・フォントなどの素材も、画面を構成するデータです。
      </Note>
    </Slide>
  );
}

export function Html({ step }: SceneProps) {
  return <Slide title="HTML：情報を要素に分け、意味と親子関係を記す" lead="タグで見出し・段落・ボタンなどの役割を表し、入れ子で構造を作ります。">
    <div className="two-columns language-detail">
      <Code label="index.html：開始タグと終了タグで囲む">{'<main>\n  <h1>学生向けAIイベント</h1>\n  <p>Web制作の基本を学びます。</p>\n  <button>詳細を見る</button>\n</main>'}</Code>
      <div><div className="html-tree"><b>main ─ ページの主要な内容</b><div><span>h1</span> 見出し</div><div><span>p</span> 説明文</div><div><span>button</span> 操作する要素</div></div>
      <Focus active={step >= 1}><div className="small-callout">mainが親、h1・p・buttonが子。ブラウザはこの親子関係を読み取り、DOMという木構造として保持します。</div></Focus></div>
    </div><Note>HTMLで情報の役割が決まると、読み上げやキーボード操作でも内容を伝えやすくなります。</Note>
  </Slide>;
}

export function Css({ step }: SceneProps) {
  return <Slide title="CSS：対象の要素を選び、見た目と配置を指定する" lead="同じHTMLでも、文字・色・余白・並べ方の指定によって見え方が変わります。">
    <div className="two-columns language-detail"><div>
      <Code label="style.css：セレクター → プロパティと値">{'h1 { color: #0c2039; }\n.event {\n  background: #eef2f6;\n  padding: 48px;\n}\nbutton { background: #c9ae76; }'}</Code>
      <p className="support-text">h1は見出し要素、.eventはclassがeventの要素を選びます。colorは文字色、paddingは内側の余白です。</p>
    </div><Browser><div className={`event-demo ${step >= 1 ? "styled" : ""}`}>
      <span className="example-label">同じHTMLにCSSを適用</span><h2>学生向けAIイベント</h2><p>Web制作の基本を学びます。</p><button type="button" disabled>詳細を見る</button>
    </div></Browser></div>
    <Note>{step === 0 ? "次の段階でCSSを適用します。内容と構造を維持したまま、見た目を比べてください。" : "CSSを適用：配色・文字・余白が変わり、情報のまとまりと操作箇所が伝わります。"}</Note>
  </Slide>;
}

export function JavaScript({ step }: SceneProps) {
  const [manual, setManual] = useState<boolean | null>(null);
  useEffect(() => setManual(null), [step]);
  const open = manual ?? step === 1;
  return <Slide title="JavaScript：操作を受け取り、表示をその場で変える" lead="ページ全体を読み直さずに、メニューの開閉・検索結果の絞り込み・入力チェックなどを行えます。">
    <div className="two-columns language-detail"><div>
      <Code label="クリックをきっかけに、DOMの表示を変更">{'const button = document.querySelector("button");\nconst detail = document.querySelector("#detail");\n\nbutton.addEventListener("click", () => {\n  detail.hidden = !detail.hidden;\n});'}</Code>
      <div className="action-chain"><span>クリック</span><b>→</b><span>処理を実行</span><b>→</b><span>DOMを変更</span></div>
    </div><div><Browser><div className="event-demo styled interactive-demo">
      <span className="example-label">実際にボタンを押して確認できます</span><h2>学生向けAIイベント</h2><p>Web制作の基本を学びます。</p>
      <button type="button" aria-expanded={open} aria-controls="detail" onClick={() => setManual(!open)}>{open ? "詳細を閉じる" : "詳細を見る"}</button>
      <div id="detail" className="event-detail" hidden={!open}>プログラム<br/><strong>講義・設計・制作実習</strong></div>
    </div></Browser><p className="support-text" aria-live="polite">現在：{open ? "詳細を表示" : "詳細を非表示"} ／ URLは変わらず、画面の一部だけが変化。</p></div></div>
    <Note>段階表示でも「閉じる → 開く → 閉じる」を再現します。JavaScriptが状態を変え、ブラウザが画面を更新します。</Note>
  </Slide>;
}

export function Url({ step }: SceneProps) {
  return (
    <Slide
      title="URLは、取得する場所を表す"
      lead="URLの各部分は、通信の方法・接続先・取得するデータを指定します。"
    >
      <div className="url-display">
        <span className={step === 0 ? "url-active" : ""}>https://</span>
        <span className={step === 1 ? "url-active" : ""}>example.com</span>
        <span className={step === 2 ? "url-active" : ""}>/events</span>
      </div>
      <div className="three-columns url-details">
        {[
          [
            "通信の方法",
            "https://",
            "HTTPSは、HTTPによる通信を暗号化して保護する仕組み。",
          ],
          [
            "接続先の名前",
            "example.com",
            "ドメイン名。DNSを使って、接続に必要なIPアドレスを調べる。",
          ],
          [
            "取得先のパス",
            "/events",
            "サーバー上の資源や、アプリケーション内の表示先を表す。",
          ],
        ].map(([t, sub, d], i) => (
          <Focus active={step === i} key={t}>
            <Card title={t} tag={sub}>
              {d}
            </Card>
          </Focus>
        ))}
      </div>
      <Note>
        URLには、ポート番号・クエリ・フラグメントなどが付くこともあります。
      </Note>
    </Slide>
  );
}

export function Network({ step }: SceneProps) {
  return (
    <Slide
      title="サーバーはデータを返し、ブラウザが画面を作る"
      lead="URLへのアクセスから表示までを、静的なWebページの例で確認します。"
    >
      <div className="network-diagram">
        <svg
          viewBox="0 0 1640 470"
          role="img"
          aria-label="ブラウザがDNSで接続先を調べ、サーバーへリクエストし、HTMLと追加のファイルを受け取る流れ"
        >
          <defs>
            <marker
              id="network-arrow"
              markerWidth="10"
              markerHeight="10"
              refX="8"
              refY="5"
              orient="auto-start-reverse"
            >
              <path
                d="M1 1 8 5 1 9"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.5"
              />
            </marker>
          </defs>
          <rect
            className="svg-panel"
            x="20"
            y="70"
            width="340"
            height="330"
            rx="10"
          />
          <text x="190" y="145" className="svg-heading">
            ブラウザ
          </text>
          <text x="190" y="198">
            利用者のPC
          </text>
          <rect
            className="svg-screen"
            x="105"
            y="232"
            width="170"
            height="112"
            rx="4"
          />
          <path className="svg-ink" d="M124 259h100m-100 22h125m-125 22h80" />
          <rect
            className="svg-panel"
            x="640"
            y="4"
            width="330"
            height="120"
            rx="10"
          />
          <text x="805" y="55" className="svg-heading">
            DNS
          </text>
          <text x="805" y="93">
            名前からIPアドレスへ
          </text>
          <rect
            className="svg-panel"
            x="1270"
            y="70"
            width="340"
            height="330"
            rx="10"
          />
          <text x="1440" y="145" className="svg-heading">
            サーバー
          </text>
          <text x="1440" y="198">
            ファイルを配信
          </text>
          <g className="server-files">
            <text x="1440" y="262">
              HTML / CSS / JS
            </text>
            <text x="1440" y="308">
              画像・フォント
            </text>
          </g>
          <motion.path
            className="network-line"
            d="M360 120L640 65"
            animate={{ pathLength: step >= 0 ? 1 : 0 }}
            markerEnd="url(#network-arrow)"
          />
          <text x="493" y="56" className="svg-label">
            ① 接続先を調べる
          </text>
          <motion.path
            className="network-line"
            d="M360 204H1270"
            animate={{
              pathLength: step >= 1 ? 1 : 0,
              opacity: step >= 1 ? 1 : 0.1,
            }}
            markerEnd="url(#network-arrow)"
          />
          <text x="810" y="183">
            ② HTTPリクエスト
          </text>
          <motion.path
            className="network-line gold"
            d="M1270 298H360"
            animate={{
              pathLength: step >= 2 ? 1 : 0,
              opacity: step >= 2 ? 1 : 0.1,
            }}
            markerEnd="url(#network-arrow)"
          />
          <text x="810" y="278">
            ③ HTMLなどをレスポンス
          </text>
          <motion.path
            className="network-line"
            d="M360 380H1270"
            animate={{
              pathLength: step >= 3 ? 1 : 0,
              opacity: step >= 3 ? 1 : 0.1,
            }}
            markerEnd="url(#network-arrow)"
          />
          <text x="810" y="424">
            ④ CSS・JS・画像も取得して描画
          </text>
        </svg>
      </div>
      <div className="explanation-strip">
        <span className="explanation-number">0{step + 1}</span>
        <p>
          {
            [
              "DNSはドメイン名に対応するIPアドレスを調べる。キャッシュがあれば問い合わせを省ける。",
              "接続を確立し、必要な資源をHTTPで要求する。HTTPSでは通信を暗号化する。",
              "サーバーはHTMLなどのデータを返す。完成した画面の画像を送るわけではない。",
              "HTMLを解析し、参照された追加ファイルを取得する。ブラウザが処理し、画面に表示する。",
            ][step]
          }
        </p>
      </div>
      <p className="caption">
        一般的な流れを簡略化しています。実際の順序や通信回数は、キャッシュや通信方式によって変わります。
      </p>
    </Slide>
  );
}

export function Rendering({ step }: SceneProps) {
  return <Slide title="HTMLの木構造とCSSから、画面ができる" lead="DOM（Document Object Model）は、ページの要素を親子関係で保持し、プログラムから操作できる仕組みです。">
    <svg className="dom-diagram" viewBox="0 0 1700 480" role="img" aria-label="HTMLをDOMの木構造に変換し、CSSを適用、位置と大きさを計算して描画する。JavaScriptはDOMを変更し表示を更新する。">
      <defs><marker id="dom-arrow" markerWidth="10" markerHeight="10" refX="8" refY="5" orient="auto"><path d="M1 1L8 5L1 9" fill="none" stroke="currentColor" strokeWidth="1.5"/></marker></defs>
      <g className="dom-box"><rect x="5" y="85" width="275" height="230" rx="8"/><text x="142" y="132" className="dom-title">HTML</text><text x="142" y="185">&lt;main&gt;</text><text x="142" y="235">&lt;h1&gt;案内&lt;/h1&gt;</text><text x="142" y="280">&lt;button&gt;詳細</text></g>
      <path className="dom-line" d="M287 200H360" markerEnd="url(#dom-arrow)"/>
      <g className="dom-box"><rect x="370" y="85" width="405" height="230" rx="8"/><text x="572" y="128" className="dom-title">DOM：要素の木構造</text><rect x="505" y="150" width="135" height="48" rx="4"/><text x="572" y="183">main</text><path className="dom-line" d="M572 198V223M475 223H670M475 223V247M670 223V247"/><rect x="409" y="247" width="132" height="48" rx="4"/><text x="475" y="280">h1</text><rect x="600" y="247" width="145" height="48" rx="4"/><text x="672" y="280">button</text></g>
      <g className="dom-css"><rect x="810" y="5" width="355" height="65" rx="6"/><text x="987" y="48">CSS：色・文字・余白</text><path className="dom-line" d="M987 70V140" markerEnd="url(#dom-arrow)"/></g>
      <path className="dom-line" d="M782 200H852" markerEnd="url(#dom-arrow)"/>
      <g className="dom-box" opacity={step >= 1 ? 1 : .35}><rect x="865" y="150" width="300" height="165" rx="8"/><text x="1015" y="195" className="dom-title">位置・大きさを計算</text><rect x="904" y="220" width="215" height="25" strokeDasharray="6 4"/><rect x="904" y="260" width="125" height="30" strokeDasharray="6 4"/></g>
      <path className="dom-line" d="M1172 230H1262" markerEnd="url(#dom-arrow)"/>
      <g className="dom-box" opacity={step >= 2 ? 1 : .35}><rect x="1275" y="85" width="410" height="230" rx="8"/><text x="1480" y="132" className="dom-title">描画して表示</text><text x="1480" y="204" className="dom-page-title">イベントの案内</text><rect className="dom-button" x="1380" y="237" width="200" height="51" rx="4"/><text x="1480" y="273">詳細を見る</text></g>
      <g opacity={step >= 2 ? 1 : .25}><path className="dom-line dom-feedback" d="M1480 325V390H572V322" markerEnd="url(#dom-arrow)"/><rect className="dom-js" x="690" y="354" width="680" height="65" rx="6"/><text x="1030" y="397">操作 → JavaScriptでDOMを変更 → 再計算・再描画</text></g>
    </svg>
    <div className="explanation-strip"><span className="explanation-number">0{step + 1}</span><p>{["HTMLのタグが、mainを親、見出しやボタンを子とするDOMの木になります。", "DOMにCSSを組み合わせ、表示する要素の位置と大きさを決めます。", "文字や図形を画面に描きます。DOMやスタイルの変更時は、必要な処理をやり直します。"][step]}</p></div>
    <Note>DOMはHTMLの元ファイルそのものとは異なります。JavaScriptで表示中のDOMを変えても、元ファイルは自動保存されません。</Note>
  </Slide>;
}

export function Local({ step }: SceneProps) {
  return (
    <Slide
      title="localhostでは、自分のPCが配信元になる"
      lead="開発サーバーとブラウザを同じPCで動かし、インターネットに公開せず確認します。"
    >
      <div className="local-comparison">
        <div className={`local-pc ${step === 0 ? "emphasized" : ""}`}>
          <span className="eyebrow">今回の制作</span>
          <h2>自分のPC</h2>
          <div className="local-inner">
            <div>
              <b>Vite</b>
              <p>開発サーバー</p>
            </div>
            <span className="double-arrow">⇄</span>
            <div>
              <b>ブラウザ</b>
              <p>画面を表示</p>
            </div>
          </div>
          <code>http://localhost:5173</code>
          <p>
            localhostは自分自身を指す名前。
            <br />
            5173は接続先のポート番号の例。
          </p>
        </div>
        <div className={`remote-host ${step === 1 ? "emphasized" : ""}`}>
          <span className="eyebrow">外部公開する場合</span>
          <h2>インターネット上の配信先</h2>
          <div className="local-inner">
            <div>
              <b>配信サーバー</b>
              <p>ビルドしたファイル</p>
            </div>
            <span className="double-arrow">⇄</span>
            <div>
              <b>利用者</b>
              <p>別のPC・スマートフォン</p>
            </div>
          </div>
          <code>https://example.com</code>
          <p>
            配信先とアクセス設定が必要。
            <br />
            今回の制作実習はローカル確認まで。
          </p>
        </div>
      </div>
      <Note>
        localhostのURLを他の人に送っても、その人のPCからあなたのページは開けません。
      </Note>
    </Slide>
  );
}
