import type { SceneProps } from "../engine/types";
import { Card, Code, Focus, Note, Slide } from "../components/Slide";
const guide = "https://student-ai-guide.dev.kupac.org";
const repo = "https://github.com/KU-PAC/OAISC2026_02_ws";
const siteExample = "https://student-ai-learning-review-jp.belovedmonk6.chatgpt.site/";
const pptxExample = "https://docs.google.com/presentation/d/100vvARO1qsVfwiNCYxVxYjaQfuNPDk6-/edit?usp=sharing&ouid=106833457352821208060&rtpof=true&sd=true";

export function Media({ step }: SceneProps) {
  return <Slide title="同じ研究レビューを、4つの媒体で伝える" lead="原稿・データ・デザイン設定を共有し、読む場面と出力形式に合わせて表現を変えます。">
    <div className="media-diagram"><div className="media-source"><span className="eyebrow">今回の作例で共有する情報</span><h2>大学生の生成AI利用と学習成果</h2><p>原稿・調査データ・出典</p><div className="media-source-divider"/><h2>デザイン設定</h2><p>配色・フォント・図表</p></div>
      <svg className="media-branches" viewBox="0 0 300 570" aria-hidden="true">{[65,205,345,485].map(y=><path key={y} d={`M0 275H120V${y}H295`}/>)}</svg>
      <div className="media-outputs">{[["Webサイト", "詳しく読む・操作して確かめる"],["PowerPoint", "本編5枚＋文献1枚で発表する"],["A4研究ブリーフ", "1枚のPDFで配布する"],["60秒の研究要約動画", "時間に沿って要点を伝える"]].map(([t,d],i)=><Focus key={t} active={i<=step}><div className="media-output"><h2>{t}</h2><p>{d}</p></div></Focus>)}</div>
    </div><Note>次は公開サイトを開き、実際の表示・ダウンロード・再生を確かめます。</Note>
  </Slide>;
}

export function Gallery({ step }: SceneProps) {
  return <Slide title="作例を見る：Web・PPTX・PDF・動画を開く" lead="ここで講義を止め、公開サイトに移動します。同じ内容が媒体ごとにどう変わるかを比べましょう。">
    <a className="visit-banner" href={guide} target="_blank" rel="noreferrer"><b>公開サイトを開く ↗</b><span>student-ai-guide.dev.kupac.org</span></a>
    <div className="gallery-grid">{[
      ["Webサイト", "要点・図表・開閉やコピー操作を確認", guide, "website"],
      ["PowerPoint", "ダウンロードして文字・図形の編集を確認", `${guide}/downloads/ai-guide.pptx`, "slides"],
      ["A4研究ブリーフ", "PDFを開き、1枚への情報整理を見る", `${guide}/downloads/ai-guide.pdf`, "flyer"],
      ["60秒の動画", "サイト末尾で再生し、説明の順序を見る", `${guide}/#sources`, "video"],
    ].map(([t,d,url,img],i)=><Focus key={t} active={i<=step}><a className="gallery-card" href={url} target="_blank" rel="noreferrer"><img src={`/examples/${img}.png`} alt={`${t}の作例プレビュー`}/><h2>{t} ↗</h2><p>{d}</p></a></Focus>)}</div>
    <Note>サイト末尾の「手元で使う」に各成果物があります。情報量・図の配置・操作・時間の違いを一つずつ挙げてください。</Note>
  </Slide>;
}

export function Implementation({ step }: SceneProps) {
  return <Slide title="作例の実装を、サンプルレポジトリで確認する" lead="完成物とソースを対応させます。講師はリンク先のファイルを開き、原稿・画面・出力のつながりを示します。">
    <a className="repo-banner" href={repo} target="_blank" rel="noreferrer">GitHub ↗　KU-PAC / OAISC2026_02_ws</a>
    <div className="source-map">{[
      ["共通の原稿・色", "sample/shared/research.ts", "データや出典、図表の元情報"],
      ["Webサイト", "sample/website/src/main.tsx", "画面の構造と動的な操作"],
      ["PowerPoint", "sample/slide/src/generate.ts", "PPTXの文字・図形・グラフを生成"],
      ["A4研究ブリーフ", "sample/flyer/src/main.tsx", "紙面を構成し、PDF・PNGへ出力"],
      ["60秒の動画", "sample/video/src/Video.tsx", "フレームに合わせて表示を変える"],
    ].map(([t,path,d],i)=><Focus active={i<=step || step>=2} key={t}><a href={`${repo}/blob/main/${path}`} target="_blank" rel="noreferrer"><b>{t}</b><code>{path}</code><span>{d} ↗</span></a></Focus>)}</div>
    <Note>共通の配色はsample/shared/tokens.ts、図表はfigures.tsx。実行・出力コマンドはsample/README.mdで確認できます。</Note>
  </Slide>;
}

export function ProductionChoices({ step }: SceneProps) {
  return <Slide title="実践では、制作物に合わせて道具を選ぶ" lead="今回はCodexでコードを編集します。WebサイトやPPTXは、ブラウザのChatGPTから制作する方法もあります。">
    <div className="three-columns choice-columns">{[
      ["今回の実習", "VS Code + Codex", "手元のリポジトリを読み、ファイルを編集・実行する。", "コード・設計書・履歴を持ち、仕組みを確かめながら改修したいとき。"],
      ["Webサイト", "ChatGPT Sites", "会話でサイトを作り、プレビューで修正し、公開・共有へ進める。", "目的や資料を渡して、Webサイトを形にしたいとき。"],
      ["発表資料", "ブラウザ版ChatGPT", "原稿と要件を渡し、編集可能なPPTXの作成を依頼できる。", "資料制作にはWorkモードを推奨。生成ファイルを開いて確認する。"],
    ].map(([tag,t,d,when],i)=><Focus key={t} active={i<=step}><Card tag={tag} title={t}><p>{d}</p><div className="choice-purpose">{when}</div></Card></Focus>)}</div>
    <div className="work-mode"><b>Workモードとは</b><p>回答に加え、資料やツールを使って、確認できる成果物まで作業を進めるモードです。</p></div>
    <Note>どの道具でも、目的・原稿・デザイン・完成条件を伝え、出力を自分で評価する進め方は共通です。</Note>
  </Slide>;
}

export function BrowserExamples({ step }: SceneProps) {
  return <Slide title="ブラウザ版ChatGPTで作った作例も見てみる" lead="同じ研究テーマのWebサイトとPPTXを開き、コードから制作した作例との構成・図解・操作の違いを比べます。">
    <div className="two-columns browser-examples"><div><a className="example-link" href={siteExample} target="_blank" rel="noreferrer"><span className="eyebrow">ChatGPT Sites</span><h2>研究レビューのWebサイト ↗</h2><p>student-ai-learning-review-jp.<br/>belovedmonk6.chatgpt.site</p></a><Code label="制作の依頼例" layoutId="sites-prompt">{'添付の原稿とdesign.mdをもとに、\n学生向けの研究レビューサイトを作って。\n図表と、補足を開閉する操作を入れて。'}</Code></div>
    <Focus active={step>=1}><a className="example-link" href={pptxExample} target="_blank" rel="noreferrer"><span className="eyebrow">ブラウザ版ChatGPT / PPTX</span><h2>研究レビューの発表資料 ↗</h2><p>本編5枚＋参考文献1枚。<br/>普及・検証知識・学習効果・実践を図解。</p></a><Code label="Workモードでの依頼例" layoutId="pptx-prompt">{'添付の原稿とdesign.mdをもとに、\n本編5枚＋文献1枚のPPTXを作って。\n文字や図形を編集できる形式で出力して。'}</Code></Focus></div>
    <Note>リンク先をブラウザで開いて実演します。閲覧にログインが必要な場合は講師の画面で共有し、続いて制作実習へ進みます。</Note>
  </Slide>;
}
