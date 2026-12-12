import type { SceneProps } from "../engine/types";
import { Browser, Card, Code, Flow, Focus, Note, Slide } from "../components/Slide";

export function Overview({ step }: SceneProps) {
  return <Slide title="Web開発は、設計・実装・確認を繰り返す" lead="完成した画面を一度で作るのではなく、小さく動かし、目的に合うかを確かめながら進めます。">
    <Flow step={step} items={[
      {title:"設計する", detail:"誰に何を伝えるか、内容・見た目・操作を決める"},
      {title:"実装する", detail:"設計書を参照して、Codexがコードを編集する"},
      {title:"動かして確かめる", detail:"ブラウザで読み、押し、幅を変えて評価する"},
      {title:"仕上げる", detail:"修正を反映し、ビルドして配布用ファイルを作る"},
    ]}/>
    <div className="workflow-return">↶　気づいた問題を設計と実装に戻す</div>
    <div className="two-columns compact"><Card title="人間が決める">目的・情報の正しさ・使いやすさ・完成の判断。</Card><Card title="Codexと進める">ファイル編集・コマンド実行・不具合調査・検証。</Card></div>
    <Note>これから、各工程でどの道具が働くかを、実際の制作順に見ていきます。</Note>
  </Slide>;
}

export function Stack({ step }: SceneProps) {
  return <Slide title="まず、PCにプロジェクトと開発の道具を揃える" lead="リポジトリは設計書・ソース・実行手順のまとまり。クローンで同じファイルを自分のPCに用意します。">
    <div className="setup-diagram"><div className="tool-box"><span className="eyebrow">GitHub</span><h2>サンプルレポジトリ</h2><p>設計書・原稿・コード<br/>package.json</p></div><b className="diagram-arrow">→<small>git clone</small></b><div className="tool-box wide"><span className="eyebrow">自分のPC / VS Code</span><h2>ワークスペースを開く</h2><p>ファイルを読む・Codexに依頼する</p><Focus active={step >= 1}><div className="tool-install"><b>npm ci</b><span>ロックファイルに従って<br/>必要な部品・道具を導入</span></div></Focus></div></div>
    <div className="three-columns compact tool-captions"><Card title="Node.js">PCでJavaScriptの開発ツールを動かす実行環境。</Card><Card title="npm">ReactやViteなどのパッケージを導入し、コマンドを実行。</Card><Card title="VS Code + Codex">フォルダを開き、設計書を参照して編集と検証を進める。</Card></div>
    <Note>この準備を、後半の実習で実際に操作します。Node.js 22.12以上・Git・Codexの認証を用意してください。</Note>
  </Slide>;
}

export function Framework({ step }: SceneProps) {
  return <Slide title="なぜフレームワークやUIライブラリを使うのか" lead="部品の再利用と、データに応じた画面更新の仕組みを使い、変更に対応しやすくするためです。">
    <div className="two-columns framework-visual"><div><span className="eyebrow">部品を再利用する</span><div className="reusable-part"><b>共通のカード部品</b><span>見出し・説明・ボタン</span></div><div className="split-arrows">↙　　　　　　　↓　　　　　　　↘</div><div className="reused-cards">{["講義", "設計", "制作"].map(t=><div key={t}><b>{t}</b><span>詳細を見る</span></div>)}</div><p className="support-text">共通部品を直すと、同じ部品を使う箇所も揃う。</p></div>
    <Focus active={step >= 1}><span className="eyebrow">状態から表示を作る</span><div className="ui-update"><div>操作する<b>メニューをクリック</b></div><span>↓</span><div>状態が変わる<b>閉じている → 開いている</b></div><span>↓</span><div>対応する画面を更新<b>メニュー項目が現れる</b></div></div></Focus></div>
    <Note>今回はReactというUIライブラリを使います。構造と更新の共通処理を任せ、内容や体験の設計に集中できます。</Note>
  </Slide>;
}

export function ViteFlow({ step }: SceneProps) {
  return <Slide title="開発サーバーを動かし、保存した変更を画面で確かめる" lead="Viteがソースをブラウザで動く形に変換し、ローカルのURLで配信します。">
    <div className="workflow-lanes"><div className="workflow-lane active"><span className="eyebrow">sample/ で実行</span><code>npm run dev</code><div className="workflow-line"><span>VS Codeで編集・保存</span><b>→</b><span>Viteが変換・配信</span><b>→</b><span>ブラウザで表示</span></div><p>TSXは画面を記述するソース形式。ブラウザには変換後のJavaScriptとCSSなどが届きます。</p></div></div>
    <Focus active={step >= 1}><div className="dev-feedback"><Browser address="http://127.0.0.1:4173"><div><h2>見出しを変更する</h2><p>ファイルを保存 → 画面に反映 → 実際に読んで判断</p></div></Browser><div><h2>動かしたまま編集する</h2><p>変更を素早く反映する仕組みで、確認と修正を繰り返せます。サーバーのターミナルは起動したままにします。</p></div></div></Focus>
    <Note>開発サーバーのURLはターミナルのLocal欄で確認します。このサンプルの標準ポートは4173です。</Note>
  </Slide>;
}

export function Feedback({ step }: SceneProps) {
  return <Slide title="画面を操作し、観察したことを修正へつなげる" lead="コードが動くことに加え、読者が必要な情報を読み、目的の操作をできるかを確認します。">
    <Flow step={step} items={[
      {title:"表示・操作", detail:"本文を読む。ボタンを押す。ウィンドウ幅を変える。"},
      {title:"問題を記録", detail:"どこで、何が起き、どうなってほしいかを書く。"},
      {title:"Codexへ修正依頼", detail:"観察・期待・再確認の条件を具体的に伝える。"},
    ]}/><div className="workflow-return">↶　同じ操作・画面幅で再確認する</div>
    <div className="two-columns compact"><Card title="観察したこと">狭い画面で、本文と画像が重なっている。</Card><Card title="期待すること">文章と画像を縦に並べ、本文を読める状態にする。</Card></div>
    <Note>見た目や動作の変更が要件に関わる場合は、設計書にも反映します。</Note>
  </Slide>;
}

export function BuildFlow({ step }: SceneProps) {
  return <Slide title="完成したら、配信用ファイルを生成して確かめる" lead="ビルドはソースを配布用にまとめる処理。公開する場合は、その出力を配信先に置きます。">
    <Flow step={step} items={[
      {title:"ソース", detail:"React / TSX / CSS / 画像"},
      {title:"ビルド", detail:"npm run buildで検査・変換・最適化"},
      {title:"配信用ファイル", detail:"dist/内のHTML・CSS・JavaScriptなど"},
      {title:"完成状態を確認", detail:"previewでブラウザ表示。公開時は配信先へ。"},
    ]}/><div className="two-columns build-details"><Code label="リポジトリのルートから実行する例">{'npm --prefix sample run build\nnpm --prefix sample run preview -w @ai-guide/website'}</Code><Card title="確認するもの">文字・画像・リンク・動的な操作。開発中と同じように動くか、生成したファイルでも確かめます。</Card></div>
    <Note>Web作例の出力はsample/website/dist/。今回の実習はローカル確認まで、インターネット公開は任意の次の工程です。</Note>
  </Slide>;
}

export function Workspace({ step }: SceneProps) {
  const rows = [
    ["design.md", "制作物共通のデザイン指針"],
    ["sample/README.md", "起動・出力・検証の手順"],
    ["sample/references/", "原稿・参考資料・素材の出典"],
    ["sample/website/design.md", "今回のWeb制作の設計書"],
    ["sample/website/src/", "Web画面とスタイルの実装"],
    ["sample/package.json", "依存関係と実行コマンド"],
    ["sample/package-lock.json", "依存パッケージの版を固定"],
  ];
  return (
    <Slide
      title="ワークスペースの中に、設計・資料・実装を揃える"
      lead="VS Codeでプロジェクトのフォルダ全体を開き、Codexが参照できる場所に情報を置きます。"
    >
      <div className="workspace-layout">
        <div className="file-tree">
          <div className="file-tree-head">OAISC2026_02_ws/</div>
          {rows.map(([name, detail], i) => (
            <div
              className={(step === 0 ? i < 4 : i >= 4) ? "active" : ""}
              key={name}
            >
              <code>{name}</code>
              <span>{detail}</span>
            </div>
          ))}
        </div>
        <div className="workspace-side">
          <Card title="README.mdで手順を確認" tag="まず読む">
            起動するフォルダ、必要な環境、コマンド、確認方法を読む。
          </Card>
          <Card title="ターミナルと差分を見る" tag="作業を確認">
            Codexが実行するコマンドと、変更されたファイルを確認する。必要に応じてエラー本文を渡す。
          </Card>
        </div>
      </div>
      <Note>
        design.mdはReactやViteの必須ファイルではなく、今回採用する設計管理の方法です。
      </Note>
    </Slide>
  );
}

export function Responsibilities({ step }: SceneProps) {
  return (
    <Slide
      title="人間が目的を決め、AIと実装・検証を進める"
      lead="AIに作業を任せるためにも、人間が判断できる設計と確認基準を用意します。"
    >
      <div className="responsibility-table">
        <div className="responsibility-head">
          <span>工程</span>
          <span>人間が担うこと</span>
          <span>AIに委任すること</span>
        </div>
        {[
          [
            "設計",
            "目的・ユーザー・優先順位を決める",
            "質問し、要件や設計案を整理する",
          ],
          ["実装", "要件と制約を確認する", "コードを書く・コマンドを実行する"],
          [
            "検証",
            "見た目・使いやすさ・内容を評価する",
            "ビルド・動作確認・不具合調査を行う",
          ],
          ["改善", "変更方針と完成を判断する", "設計書と実装を更新する"],
        ].map(([a, b, c], i) => (
          <Focus active={i <= step} key={a}>
            <div className="responsibility-row">
              <b>{a}</b>
              <p>{b}</p>
              <p>{c}</p>
            </div>
          </Focus>
        ))}
      </div>
      <Note>
        成果物の正しさ、公開する情報、利用する素材、最終的な意思決定は、人間が確認します。
      </Note>
    </Slide>
  );
}
