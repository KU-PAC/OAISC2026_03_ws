# 研究発表PPTXの設計

基準は[共通design.md](../../design.md)。その情報階層・図解・媒体別の可読性を、[spec.md](spec.md)の本編5枚＋文献1枚に適用する。

- ネイビー・白・薄いグレー・細い罫線を基調とし、金は接続と進行に限定。
- 16:9、約13.333×7.5インチ。左右0.6インチ。見出し30pt、主文18〜25pt、図のラベル13〜20pt、出典9〜11pt。意味の途中で一文字だけ折り返さない。
- PptxGenJSのネイティブグラフ2点、推定効果の点と区間はネイティブの図形・線で描く。数値は `shared/research.ts` と `shared/content.ts`。
- 効果図は同じ実験内の対照群との差。範囲−15〜+45得点ポイント。近似95%CIは係数±1.96×SE。異なる研究の効果量を同じグラフへ混在させない。
- 機序の矢印は定性的な解釈、Human–AI sandwichは元レポートの提案と明示。
- 発表者ノートに研究対象・制約・参考文献・原典URL・詳細説明を残す。

OpenXMLで6枚・編集可能性・2グラフを検証し、LibreOffice等で実際に描画して目視する。`npm run preview -w @ai-guide/slide` はLibreOffice・Poppler・FFmpegで全6枚の `output/preview.png` を生成する。PowerPoint実機での編集結果は別途確認する。
