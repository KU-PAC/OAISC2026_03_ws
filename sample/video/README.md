# 60秒の研究要約動画

`sample/` で以下を実行します。

```sh
npm run dev:video
npm run export:video
```

Remotion Studioは `http://localhost:4175`。`StudentAIGuide` を選択すると、各章・任意のフレームを確認できます。

- [MP4](output/ai-guide.mp4)
- [出典・条件・構成の説明文](output/description.md)
- 代表PNG：120・360・600・780・1080・1440・1710フレーム（`output/frame-番号.png`）

構成は普及（0〜8秒）、検証知識（8〜16秒）、海外RCT（16〜30秒）、支援設計（30〜42秒）、実践モデル（42〜54秒）、評価（54〜60秒）。約23秒から、練習時の棒を点線で残してAIなし試験へ変形します。支援設計は分岐する経路、実践モデルは一枚の原稿の移動・助言・修正・自力再現で表します。場面内の字幕も説明に合わせて進みます。

実装は `src/Video.tsx`、動きと字幕のタイミングは `src/motion.ts`、共通データと章構成は `../shared/research.ts`、出力は `scripts/render.ts`。`video/` から `node --import tsx scripts/render.ts --stills-only` で代表画面だけを先に描画できます。

`video/` から `node --import tsx scripts/render.ts --preview` で半解像度の60秒プレビューを `/tmp/oaisc-video-preview.mp4` に出力できます。本番MP4は保持します。完成後は `node scripts/verify-motion.mjs` で全編をデコードし、本文図の長い静止を診断します（FFmpegが必要）。図の変化を確認するため、字幕と進行バーは診断領域から除きます。目視で意味と可読性も確認してください。

無音・1920×1080・30fps・60秒・H.264。MP4と説明文を一緒に配布してください。Chromiumの導入・指定は [全体README](../README.md) を参照。Remotionには [公式ライセンス](https://www.remotion.dev/license) が適用されます。
