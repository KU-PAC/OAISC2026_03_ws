# 質問箱で学ぶバックエンド

学生が質問を投稿し、講師が「回答済み」にできる質問箱を使うワークショップです。HTTPの要求をHonoで受け、Drizzle ORMを通じてSQLiteに保存する流れと、セッションによる本人確認・権限判定を学びます。

| 教材 | 内容 |
| --- | --- |
| [講義用Webスライド](materials/README.md) | 全42ページ・121段階。前半でAPI契約・データ・権限を設計し、後半で質問箱を構築・検証 |
| [段階別の質問箱](sample/README.md) | HTTP応答、メモリ版、SQLite版、認証付き完成版。完成版はReactの操作画面付き |

公開版は [講義スライド](https://backend-workshop.dev.kupac.org/) と [授業の質問箱](https://question-box.dev.kupac.org/) です。質問箱のログイン情報の取得と更新手順は [AWS配信手順](materials/infra/README.md) にまとめています。

## 起動

Node.js 22.12以上の対応LTSとnpmを用意します。リポジトリのルートから、下の2組を**別々のターミナル**で実行します。

**講義スライド**

```sh
npm --prefix materials ci
npm --prefix materials run dev
```

Viteが表示するローカルURLを開きます。標準は http://127.0.0.1:5173 です。左右の矢印キーまたは画面下のボタンで進みます。

**完成版の質問箱**

```sh
npm --prefix sample ci
npm --prefix sample run dev
```

http://127.0.0.1:3000 を開きます。学生と講師の実習用パスワードは起動した端末に表示されます。学生で投稿してから、講師で入り直して同じ質問を回答済みにしてください。停止はCtrl+Cです。

## 実習

[実装手順](materials/lab.md) に沿って、HonoでGETとPOSTを書き、保存先をSQLiteに切り替えます。

配布版の質問本文は200文字までです。スライド37〜40ページを参照して上限を80文字に変更し、境界値での応答、DBの件数、利用者の権限を確認します。
