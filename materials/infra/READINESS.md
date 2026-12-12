# QRコードの追加・公開（2026年12月5日）

公開URL：https://web-design-workshop.dev.kupac.org/

47ページ・125段階の講義資料を公開しました。2ページ目にワークショップ登録・チェックイン、35ページ目にワークショップチェックアウト・スタジオ登録・スタジオチェックインのQRコードと同じURLへのリンクを追加しています。

- `deploy.mjs --execute --site=materials`で講義資料を更新し、CloudFront無効化の完了を確認。
- `verify.mjs --site=materials`で全13ファイルのSHA-256・MIME・キャッシュ指定、HTTPS、トップ、存在しない資源の応答を確認。
- 公開URLの実ブラウザで2ページ目・35ページ目、5つのリンク先と新しいタブの指定、画像読み込みを確認。ブラウザエラー・取得失敗なし。
- 公開画面に表示された5つのQRコードを読み取り、リンク先URLとの一致を確認。

確認結果は`.build/materials-qr-publication.json`、公開画面は`.build/live-workshop-attendance.png`と`.build/live-studio-attendance.png`に保存しています。

---

# 講義資料の更新・公開（2026年12月5日 12:41 JST）

公開URL：https://web-design-workshop.dev.kupac.org/

45ページ・123段階に再構成しました。3技術の個別説明、JavaScriptの実操作、DOM・描画の図解、開発ワークフロー、4媒体とChatGPTの作例、クローンからのVS Code実習を追加し、開発者ツールと旧媒体別出力の講義を削除しました。

- ビルド、ナビゲーションのテスト、全ページ・段階の往復と連続キー入力に成功。
- 全123段階でブラウザエラー・外部通信・はみ出しなし。画面サイズ変更とJavaScriptの開閉操作も成功。
- `deploy.mjs --execute --site=materials`で既存配信先を更新し、CloudFront無効化の完了を確認。
- `verify.mjs --site=materials`で全8ファイルのSHA-256・MIME・キャッシュ指定、HTTPS、トップ、存在しない資源の応答を確認。
- 公開URLの実ブラウザで45ページ、JavaScriptの開閉、左右の依頼例表示を再確認。ブラウザエラーなし。
- 公開作例サイトをブラウザで訪問し、Web表示とPDF・PPTX・MP4の200応答を確認。

公開確認ログと画像は`.build/materials-publication.json`、`.build/materials-live-*.png`、全段階の結果は`../test-results/report.json`に保存しています。

指定のKU-PAC/OAISC2026_02_wsの公開mainには`sample/`と共通`design.md`がなく、追加の可否をユーザーに確認中です。追加用の別クローンは`/tmp/workshop-public-repo`、ローカルブランチは`workshop/update-lesson-and-samples`、準備済みコミットは`fce1359`。新規導入とビルドは成功しています。GitHubへのpushは未実施です。

ChatGPT Sitesの提供作例は外部取得で401。PPTXの本文は接続済みDriveで確認し、両方を講義中に開くリンクとして掲載しています。

---

# 最新の公開状態

確認日：2026年12月5日（Asia/Tokyo）。既存AWS構成へ研究レビュー版のサンプルを公開しました。

| 項目 | 結果 |
| --- | --- |
| 公開URL | https://student-ai-guide.dev.kupac.org |
| AWS | アカウント366950153268、プロファイルkupac、東京リージョン |
| S3 | oai-sc-2026-02-sample-366950153268 |
| CloudFront | E2EQR1OTW39E7F / dpnku0z1iv2ra.cloudfront.net |
| 更新対象 | サンプルのWeb・PDF・PPTX・60秒MP4・ポスター・説明文 |
| 公開用ファイル | 506ファイル、17,358,762バイト |
| キャッシュ更新 | CloudFront無効化の完了を確認 |
| 公開内容 | 全506ファイルのSHA-256・MIME・キャッシュ指定が準備済みファイルと一致 |
| HTTP | HTTPSのトップ200、HTTPからHTTPSへの301、存在しないアセットは実際の403/404 |
| 実ブラウザ | PC・390px表示、研究図表、アンカー、非同期コピー、60秒動画のメタデータと実再生。ブラウザエラーなし |

内容更新は `deploy.mjs --execute --site=sample`、公開検証は `verify.mjs --site=sample` を使用しました。インフラは既存の配信先を利用しています。

マニフェスト、公開検証記録、スクリーンショット、更新前index.htmlのS3バージョンはGit管理外の `.build/` に保存しています。内容更新の手順は [README.md](README.md) を参照してください。

---

# 初期化前の実施結果（履歴）

2026年12月5日にTerraform初期化前で停止した時点の記録です。現在の公開状態は上記を参照してください。

## 実装とパラメータ

- 講義：`https://web-design-workshop.dev.kupac.org`。ビルド元 `materials/`。
- サンプル：`https://student-ai-guide.dev.kupac.org`。ビルド元 `sample/website/`。
- AWSアカウント・プロファイル・リージョン・証明書・既存ゾーン・stateバケットは `ref/infra` から設定。
- リソース名は `oai-sc-2026-02` で分離。stateキーは `webpage/oai-sc-2026-02/terraform.tfstate`。
- 参照元の設定・リソース・state・planは変更していません。ロックファイルだけを再利用しています。

## 実行した確認

| 確認 | 結果 |
| --- | --- |
| Terraformの整形・HCL構文 | `terraform fmt -check materials/infra` 成功 |
| JS構文 | 準備・事前確認・配信・検証スクリプトの `node --check` 成功 |
| ローカルテスト | 8件成功。入力、証明書の対象、キャッシュ、MIME、アップロード順、公開先、配布ファイルの取り扱いを確認 |
| 講義ビルド | 4ファイル、472,583バイトを `.build/materials/` に準備 |
| サンプルビルド | 504ファイル、14,037,393バイトを `.build/sample/` に準備 |
| 配布ファイル | Webに同梱するPDF・PPTX・MP4が各媒体の出力とSHA-256で一致 |
| 実ブラウザ | ステージングした静的ファイルから、講義スライドとAI活用ガイドが別々に表示されることを確認。ブラウザエラーなし |
| サンプルのダウンロード | PDF・PPTX・MP4のHTTP応答と実ファイルのシグネチャを確認 |
| 存在しないアセット | HTMLへフォールバックせず404を返すことを確認 |
| 公開dry-run | `node materials/infra/deploy.mjs --dry-run` 成功。実際のAWS操作なし |

マニフェスト、ブラウザ確認結果、スクリーンショットはGit管理外の `.build/` に保存しています。配布するのは `.build/materials/`・`.build/sample/` のみです。

## AWSの読み取り確認

SSO期限切れをユーザーが再認証した後、`preflight.mjs` が成功しました。

| 対象 | 確認結果 |
| --- | --- |
| プロファイル | `kupac` |
| STSアカウント | `366950153268`、設定と一致 |
| ACM | 指定のus-east-1証明書がISSUED、両ホストをカバー |
| 公開ゾーン | `kupac.org`、Zone ID `Z065688913S02H8JQJUG` |
| 子ゾーン | `dev.kupac.org` へのNS委任なし |
| 公開予定ホスト | 2ホストとも同名DNSレコードなし |
| stateバケット | 指定アカウント所有のバケットにアクセス可能 |

AWSの確認は読み取りAPIのみです。state本文の取得・書き込み、リソース作成は行っていません。

## 未実行と次の作業

`terraform init`・`validate`・`plan`・`apply`、アップロード、CloudFront無効化、DNS作成は未実行です。`materials/infra/.terraform/` は作成していません。

次は [README.md](README.md) の手順で `terraform -chdir=materials/infra init` から開始できます。プロバイダースキーマに基づく検証、state・ロックの書き込み権限、AWSの作成権限、バケット名・CloudFront Aliasの最終競合は、その先の検証事項として残ります。
