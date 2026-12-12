# 編集可能なPowerPoint

`sample/` で以下を実行します。

```sh
npm run export:slide
```

- [本編5枚＋参考文献1枚のPPTX](output/ai-guide.pptx)
- [出典と掲載条件](output/sources.md)
- [PPTXを描画したプレビュー](output/preview.png)

編集するソースは `src/generate.ts`。共通のタイトル・手順・利用率は `../shared/content.ts`、知識・実験の数値と原典は `../shared/research.ts`、色は `../shared/tokens.ts` を参照します。文字・図形・矢印・2グラフ・推定点・信頼区間をPowerPoint上でも編集できます。グラフには数値を持つワークブックを埋め込みます。

フォントは `Noto Sans CJK JP` を指定します。表示端末に同フォントを入れるか、PowerPoint上で使用する日本語フォントに置き換えて文字切れを確認してください。利用端末での編集結果を継続して使う場合は、再生成による上書きを避けるため別名保存します。

全体テストでは6枚、ネイティブ要素、グラフデータ、寸法を確認します。ノートにも原典・前提・参照先を記録しています。[仕様](spec.md)・[設計](design.md)・[全体README](../README.md) を参照してください。

描画プレビューを更新する場合は、LibreOffice、Poppler (`pdftoppm`)、FFmpegを用意して `sample/` で `npm run preview -w @ai-guide/slide` を実行します。LibreOfficeの実行ファイルは `LIBREOFFICE_PATH` で指定できます。PPTX再生成後はプレビューも更新してください。
