# 03 SQLiteで質問を永続化する

`sample/` で `npm run step:3` を起動します。テーブルの作成と教材用利用者の準備は自動です。この段階の投稿者は学生に固定しています。

```sh
curl -i --json '{"text":"主キーとは？"}' http://127.0.0.1:3000/api/questions
curl -i http://127.0.0.1:3000/api/questions
```

実際に返ったIDを控え、サーバーをCtrl+Cで止めます。同じコマンドで起動し直した後にもそのIDと本文が残ります。SQLite CLIがあれば、`sample/` から次のSQLでも比較できます。

```sh
sqlite3 data/step3.sqlite 'SELECT id, author_id, text, answered FROM questions ORDER BY id;'
```

[Drizzleクエリ](database.ts)、[テーブル定義](schema.ts)、[変更SQL](migrations/) を順に開きます。SQLiteで `answered` は0または1、APIではfalseまたはtrueです。
