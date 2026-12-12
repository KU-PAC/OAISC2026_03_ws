# A4研究ブリーフ

`sample/` で以下を実行します。

```sh
npm run dev:flyer
npm run export:flyer
```

プレビューは `http://127.0.0.1:4174`。生成時は別のローカルサーバーを自動起動・終了します。

- [A4 PDF](output/ai-guide.pdf)
- [確認用PNG](output/ai-guide.png)

利用経験率、検証・引用知識、実験の推定効果・信頼区間の3図、代替／補完の比較表、6手順と評価指標をA4縦1ページに配置しています。

編集先は `src/main.tsx` と `src/style.css`。数値・条件は `../shared/research.ts`、SVGは `../shared/figures.tsx`。原典は [確認記録](../references/sources.md) を参照。生成時に実寸・紙面超過・3点のベクター図を検証します。

出力後はPDFを実寸で確認してください。Webの配布ファイルを更新する場合は `npm run sync:downloads` とWebビルドを実行します。[仕様](spec.md)・[設計](design.md) も参照してください。
