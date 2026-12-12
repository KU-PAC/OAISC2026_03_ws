# 02 メモリに投稿する

`sample/` で `npm run step:2` を起動し、別の端末で実行します。

```sh
curl -i --json '{"text":"SQLとは？"}' http://127.0.0.1:3000/api/questions
curl -i --json '{"text":"   "}' http://127.0.0.1:3000/api/questions
curl -i http://127.0.0.1:3000/api/questions
```

順に201、400、200が返ります。最初の投稿だけが残ります。Ctrl+Cで止めて再起動し、同じGETで空配列になることを確かめます。[投稿処理](app.ts)
