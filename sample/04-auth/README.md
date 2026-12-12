# 04 利用者を特定し、講師だけに更新を許す

`sample/` で `npm run dev` を起動し http://127.0.0.1:3000 を開きます。起動した端末のパスワードを使います。画面での操作と同じAPIをcurlでも確認できます。

### curlによる権限の比較（bash / zsh）

別の端末に以下を入力します。ログインのJSONにある2か所のパスワードを、今回の起動時に表示された値に置き換えます。Cookieは一時ディレクトリに役割別に保存します。

```sh
api=http://127.0.0.1:3000/api
jars=$(mktemp -d)

curl -i -c "$jars/student" --json '{"name":"student","password":"学生用パスワード"}' "$api/login"
curl -i -c "$jars/teacher" --json '{"name":"teacher","password":"講師用パスワード"}' "$api/login"
curl -i -b "$jars/student" --json '{"text":"SQLとは？"}' "$api/questions"
```

201の応答に含まれる実際のIDを次の `qid` に設定します。先に未ログイン・学生で更新を試し、GETで `answered: false` を確認します。その後、講師で同じ更新を行います。

```sh
qid=1
curl -i -X PATCH "$api/questions/$qid/answer"
curl -i -b "$jars/student" -X PATCH "$api/questions/$qid/answer"
curl -s -b "$jars/student" "$api/questions"
curl -i -b "$jars/teacher" -X PATCH "$api/questions/$qid/answer"
curl -s -b "$jars/student" "$api/questions"
curl -i -b "$jars/student" -X POST "$api/logout"
curl -i -b "$jars/teacher" -X POST "$api/logout"
```

3回のPATCHは順に401、403、200です。最後のGETでは質問のIDと本文は同じで、`answered` がtrueになります。Cookieをサーバー側で確認する処理と更新前の権限判定は [app.ts](app.ts) にあります。
