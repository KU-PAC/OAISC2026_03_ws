# Webサイト

`sample/` で `npm ci` の後、`npm run dev` を実行します。Webサイトの作例が `http://127.0.0.1:4173` で起動し、ブラウザが開きます。自動で開かない場合は、このURLへアクセスしてください。教材用のポート5173とは別のURLです。

```sh
cd sample
npm run dev
```

ビルドは `npm run build -w @ai-guide/website`、確認用配信は `npm run preview -w @ai-guide/website`。出力先は `website/dist/` です。ビルドしたHTMLはHTTPサーバーから開いてください。

原稿・配色は `../shared/content.ts`・`../shared/tokens.ts`、ページ構成と操作は `src/main.tsx`、配置は `src/style.css`。本文は国内調査・実験研究・代替／補完・実践と評価の順に構成します。「補足：論証点検の作例を開く」では初稿・原典照合・修正を切り替えられます。コピーに失敗すると手動コピー欄を表示します。動画はページ下部で再生でき、内容の説明・出典も確認できます。出典の外部リンク以外はローカルで完結します。

PDF・PPTX・MP4を更新するときは `sample/` で `npm run export`。生成済みファイルをコピーするだけなら `npm run sync:downloads` の後、Webを再ビルドします。

仕様は [spec.md](spec.md)、具体的な表示条件は [design.md](design.md)、全体の環境と検証は [sample/README.md](../README.md) を参照してください。
