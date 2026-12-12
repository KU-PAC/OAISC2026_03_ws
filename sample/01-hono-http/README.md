# 01 Honoで空の一覧を返す

`sample/` で `npm run step:1` を起動し、別の端末から送信します。

```sh
curl -i http://127.0.0.1:3000/api/questions
```

`200` と `[]` が返ります。[server.ts](server.ts) のルートを確認し、URLの末尾を `missing` に変えたときの404と比べます。
