# 講義スライドとサンプルサイトのAWS公開

`ref/infra` のS3・CloudFront・Route 53構成を参考に、2サイトをそれぞれ独立したオリジンと配信先で公開します。既存のS3・CloudFront・Route 53構成を利用して静的ファイルを更新できます。2026年12月5日に研究レビュー版のサンプルを公開・検証しました。最新結果は [READINESS.md](READINESS.md) を参照してください。

## 公開対象とパラメータ

| 対象 | ビルド元 | 公開URL | S3バケット |
| --- | --- | --- | --- |
| 講義スライド | `materials/` → `materials/dist/` | https://web-design-workshop.dev.kupac.org | `oai-sc-2026-02-materials-366950153268` |
| Webサイトの作例 | `sample/website/` → `sample/website/dist/` | https://student-ai-guide.dev.kupac.org | `oai-sc-2026-02-sample-366950153268` |

サンプルは生成AI活用ガイドのサイトです。教材のスライド、A4チラシのプレビューアプリをサンプルサイトとして配信しないよう、ビルド元・出力先・アップロード元を固定しています。Webの `downloads/` にあるPDF・PPTX・MP4と、元レポートの同梱アセットも公開対象です。

| パラメータ | 設定値 | 決定根拠 |
| --- | --- | --- |
| AWSアカウント | `366950153268` | 参照元のアカウント制限・ARN |
| AWSプロファイル | `kupac` | 参照元のバックエンド・プロバイダー |
| S3リージョン | `ap-northeast-1` | 参照元と同じ東京 |
| 既存公開ゾーン | `kupac.org` | 参照元の `dns_zone_name` |
| ドメイン接尾辞 | `dev.kupac.org` | 参照元の各公開URLと証明書の対象 |
| ACM | `arn:aws:acm:us-east-1:366950153268:certificate/eae9b4d5-8346-4a57-8901-1b2d6d534c78` | 参照元と同じ既存証明書 |
| リソース名の接頭辞 | `oai-sc-2026-02` | このリポジトリ用に新規設定 |
| CloudFront価格クラス | `PriceClass_200` | 参照元に合わせる |

公開ホスト名は、ユーザーの「内容に照らして適当な名前を考える」という指定に従い、講義テーマとサンプルの内容から選定しました。再認証後の読み取り確認で、既存証明書がISSUEDかつ2ホストをカバーすること、選択した公開ゾーンに両ホストの既存DNSレコードがないことを確認しました。

可変パラメータは [terraform.tfvars.json](terraform.tfvars.json) に集約します。Node.jsの準備・公開スクリプトも同じファイルを参照し、`TF_VAR_*` の上書きに対応します。プロファイルは `TF_VAR_aws_profile` → `AWS_PROFILE` → JSONの順で選びます。パラメータを変えたら、公開用ファイルを再準備してください。

## Terraform stateの分離

既存のstateバケット `terraform-state-bucket-366950153268-ap-northeast-1-an` を使い、キーはワークショップ専用の `webpage/oai-sc-2026-02/terraform.tfstate` とします。参照元の `webpage/signal-arcade/terraform.tfstate` とは別です。S3ロックファイルと暗号化を有効にします。

参照元からコピーしたのは `.terraform.lock.hcl` のみです。AWSプロバイダーは参照元と同じ6.73.0で固定されています。`.terraform/`、state、保存済みplanはコピーしていません。stateバケット自体や既存のゲーム用リソースは管理・変更しません。

## 構成と配信仕様

- 各サイトに非公開S3バケットとCloudFrontディストリビューションを作成。S3のパブリックアクセスをブロックし、BucketOwnerEnforced、AES256暗号化、バージョニングを設定します。
- OACのSigV4署名を使い、対応するCloudFrontディストリビューションからの `s3:GetObject` のみをバケットポリシーで許可します。
- 既存Route 53ゾーンにA／AAAAのAliasを追加。既存レコードを上書きしません。既存ACM証明書を指定し、HTTPはHTTPSへ転送、最低TLSは1.2です。
- 2つのアプリはルートとハッシュアンカーで動くため、参照元のSPAパス書き換えは追加しません。不明なパス・存在しないJS・PDFは403／404を維持し、HTMLに置き換えません。
- ハッシュ付き `assets/` は `public,max-age=31536000,immutable`。HTML・favicon・ライセンスと、同じ名前で更新する `downloads/ai-guide.*` は `no-cache` です。CloudFrontの最小TTLは0とし、オリジンの指定を尊重します。
- 公開処理はハッシュ付きアセット → 固定名ファイル → 最後に `index.html`。MIME型も明示して毎回設定し、旧ハッシュの削除は行いません。

公式仕様の参照：[S3バックエンド](https://developer.hashicorp.com/terraform/language/backend/s3)、[CloudFront OAC](https://docs.aws.amazon.com/AmazonCloudFront/latest/DeveloperGuide/private-content-restricting-access-to-s3.html)、[AWSプロバイダー6.73.0のキャッシュポリシー](https://github.com/hashicorp/terraform-provider-aws/blob/v6.73.0/website/docs/r/cloudfront_cache_policy.html.markdown)。

## 初期化前に実行できる作業

以降のコマンドは、特記がない限りリポジトリのルートから実行します。Node.js 22.12以上、Terraform 1.10以上、AWS CLI v2が必要です。依存関係が未導入なら、先に `npm --prefix materials ci` と `npm --prefix sample ci` を実行してください。

```sh
# AWSへ接続しない事前確認
node materials/infra/preflight.mjs --offline

# ローカルの2サイトをビルドし、配布ファイル・MIME・キャッシュ設定を記録
node materials/infra/prepare.mjs

# AWSへの問い合わせ・アップロードを行わず、公開コマンドを確認
node materials/infra/deploy.mjs --dry-run

# 設定・アップロード順序・誤配信防止などのローカルテスト
node materials/infra/tests/infra.test.mjs
terraform -chdir=materials/infra fmt -check

# 準備した静的ファイルだけをHTTP配信し、実ブラウザで2サイトを確認
node materials/infra/tests/sites.mjs
```

準備結果はGit管理外の `.build/` に保存します。公開するディレクトリは `.build/materials/` と `.build/sample/` のみで、マニフェスト・確認ログ・ソース・Terraform設定はアップロードしません。`manifest.json` は各ファイルのSHA-256・サイズ・MIME型・キャッシュ指定と、公開先の設定を保持します。公開時に再照合し、設定やファイルが変わっていたら再準備を求めます。

`prepare.mjs` はサンプル内のPDF・PPTX・MP4の生成元と、Webに同梱するコピーの一致も確認します。古い場合は `sample/` で `npm run sync:downloads`、原稿や色から全媒体を作り直す場合は `npm run export` を行い、その後に準備をやり直します。

## AWS側の事前確認と残る確認事項

2026年12月5日（日本時間）、初回はSSOトークン期限切れで失敗しましたが、ユーザーの再認証後に事前確認が通りました。アカウント `366950153268`、証明書のISSUED状態と2ホストへの適合、公開ゾーン `kupac.org`（`Z065688913S02H8JQJUG`）、子ゾーン委任がないこと、両ホストの既存DNSレコードがないこと、stateバケットへのアクセスを確認済みです。実施結果は [READINESS.md](READINESS.md) を参照してください。

別のタイミングで再確認するときは次を実行します。読み取りのみで、Terraform初期化・AWSリソース変更は行いません。ログインが有効なら `aws sso login` は不要です。

```sh
aws sso login --profile kupac
node materials/infra/preflight.mjs
```

この確認は、アカウント、証明書のISSUED状態・2ホストへの適合、公開ゾーン、子ゾーンへの委任、stateバケットへのアクセスを検査し、対象ホストの既存DNSレコードも報告します。既存レコードがあれば初回plan時に所有・衝突を確認してください。

確認済み事項と、init・plan以降に残る確認事項は以下です。

| 項目 | 状態 |
| --- | --- |
| SSO認証・アカウント | 再認証後、想定アカウントとの一致を確認済み |
| 証明書 | 指定ARNがISSUEDかつ両ホストをカバーすることを確認済み |
| DNS | 公開ゾーン、子ゾーン委任なし、両ホストの既存レコードなしを確認済み |
| state | バケットと所有アカウントへのアクセスを確認済み。キーの利用可否、stateオブジェクト・ロックファイルの書き込み権限はinit・plan以降で確認 |
| 作成権限・名前の競合 | S3、CloudFront、Route 53の作成権限とバケット／Alias名の最終可用性は未確認。planとAWSの作成時検査で確認 |

`dev.kupac.org` が別ゾーンに委任されている場合は `dns_zone_name` を権威のある子ゾーンへ変更してください。既存レコード・CloudFront Aliasを取り込む必要がある場合は、所有を確認してからimport方針を決めます。

## 初回のインフラ構築手順

以下は初回構築用です。既存サイトの内容更新には次節の手順を使ってください。準備・公開スクリプトはTerraformの初期化やapplyを呼び出しません。

```sh
terraform -chdir=materials/infra init
terraform -chdir=materials/infra validate
terraform -chdir=materials/infra plan -out=deploy.tfplan

# planを確認した後、その保存済みplanを適用
terraform -chdir=materials/infra apply deploy.tfplan

# 作成先を確認
terraform -chdir=materials/infra output sites

# マニフェストを照合してS3へ配信し、CloudFront無効化の完了を待つ
node materials/infra/deploy.mjs --execute

# HTTPS・実ファイルの一致・MIME・キャッシュ・存在しないファイルを確認
node materials/infra/verify.mjs
```

別名のAWSプロファイルを使う場合は、バックエンドとプロバイダーを揃えるため `TF_VAR_aws_profile` を設定し、initには `-backend-config=profile=そのプロファイル名` を渡します。既にstateがある状態でバックエンド設定やプロジェクト名を変更する場合は、state移行を別途検討してください。

## ファイル一覧

| ファイル | 用途 |
| --- | --- |
| `versions.tf`・`.terraform.lock.hcl` | Terraform／プロバイダーと独立したS3バックエンド |
| `variables.tf`・`terraform.tfvars.json` | パラメータと入力検証 |
| `main.tf`・`outputs.tf` | S3・OAC・CloudFront・DNSと公開先出力 |
| `lib.mjs` | 共通設定、公開ファイル一覧、MIME・キャッシュ、公開先の照合 |
| `prepare.mjs` | ローカルビルドとステージング。AWS・initを呼ばない |
| `preflight.mjs` | オフライン確認／AWSの読み取り確認 |
| `deploy.mjs` | デフォルトはdry-run。`--execute` のときのみ作成済み配信先へアップロード |
| `verify.mjs` | 公開後のファイル・HTTPS・キャッシュ確認 |
| `tests/` | 初期化せずに実行できる設定・静的サイトの検証 |

`terraform fmt` によるHCLの構文・整形確認は初期化前に実施できます。プロバイダーのスキーマに基づく `terraform validate` と、AWSの実状態に基づく `plan` はinit後に実行してください。

## 既存サンプルサイトの内容更新

公開先は https://student-ai-guide.dev.kupac.org です。PDF・PPTX・MP4を再生成した場合は、先に `sample/` で `npm run sync:downloads` を行います。

```sh
node materials/infra/prepare.mjs
node materials/infra/tests/sites.mjs
node materials/infra/deploy.mjs --dry-run --site=sample
node materials/infra/deploy.mjs --execute --site=sample
node materials/infra/verify.mjs --site=sample
```

`--site=sample` はサンプル、`--site=materials` は講義を選択します。省略時は2サイトが対象です。アップロード後にCloudFront無効化の完了を待ち、公開ファイルのSHA-256・MIME・キャッシュ・HTTPSを検証します。
