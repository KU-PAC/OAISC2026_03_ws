# 第3回バックエンド実習の公開

| 公開先 | 配信する内容 |
| --- | --- |
| [講義スライド](https://backend-workshop.dev.kupac.org/) | 全42ページの教材、参加フォームのQR画像 |
| [授業の質問箱](https://question-box.dev.kupac.org/) | Reactの操作画面と同一オリジンの `/api/*` |

両サイトの静的ファイルは個別の非公開S3バケットからCloudFrontのOAC経由で配信します。Route 53のA・AAAAエイリアス、既存のACM証明書を使います。第3回のTerraform stateは `webpage/oai-sc-2026-03/terraform.tfstate` です。

## 質問箱

CloudFrontは `/api/*` の全メソッドとCookieを東京のEC2へHTTPSで転送します。APIの応答はキャッシュしません。EC2ではCaddyがTLSを終端し、ループバックで待ち受けるHonoへ転送します。ポート443はCloudFrontのオリジン向けIP範囲、80はACME証明書の発行・更新に使用します。

SQLiteのファイルは専用の暗号化EBSの `/srv/question-data/questions.sqlite` に保存します。EC2は `t3.micro` 1台で、APIはsystemdサービス `question-box` として動きます。サービスを再起動するとログインセッションが失効し、質問と回答状態は残ります。

学生・講師のパスワードは初回インストール時に別々に発行し、東京リージョンのSSM Parameter StoreにSecureStringで保存します。運営者はAWSコンソール、または次のコマンドで必要な役割の値を取得できます。受講者には学生用の値を案内します。

```sh
aws ssm get-parameter --profile kupac --region ap-northeast-1 \
  --name /oai-sc-2026-03/question-box/student --with-decryption --query Parameter.Value --output text
```

講師用は同じパスの末尾を `teacher` に変更します。

## デプロイ

リポジトリのルートから実行します。APIのパッケージは配信先と同じUbuntu 24.04 x86_64でNode.js 24を使って作ります。Node実行ファイルと、そのABIに対応するbetter-sqlite3、作例の実行コード、マイグレーションを非公開のアーカイブにまとめます。

```sh
npm --prefix materials ci
npm --prefix sample ci
node materials/infra/prepare.mjs
node materials/infra/runtime/package.mjs
node materials/infra/tests/infra.test.mjs
node materials/infra/tests/sites.mjs
node materials/infra/preflight.mjs
terraform -chdir=materials/infra init -lockfile=readonly
terraform -chdir=materials/infra plan -out=.build/workshop.tfplan
```

インフラやAPIを変更したときは差分を確認して保存したplanを適用します。Systems ManagerがアーカイブのSHA-256を照合し、サービスを更新します。

```sh
terraform -chdir=materials/infra apply .build/workshop.tfplan
```

静的ファイルはアセットの後にHTMLを公開します。CloudFrontのキャッシュ無効化が完了したら、公開内容のSHA-256、MIME型、キャッシュ指定、HTTPS転送を検証します。`--site=materials` または `--site=sample` で片方だけ更新できます。

```sh
node materials/infra/deploy.mjs --dry-run
node materials/infra/deploy.mjs --execute
node materials/infra/verify.mjs
```
