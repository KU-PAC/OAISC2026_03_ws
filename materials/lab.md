# 一つのAPIを段階的に組み立てる

スライド25〜32ページに対応します。`sample/` で `npm ci` を済ませ、VS Codeで `sample/work/server.ts` を新規作成します。下のコードを各段階でこのファイルに書きます。起動コマンドは3段階とも同じです。

```sh
node --import tsx work/server.ts
```

要求は別の端末から送ります。次の段階に進む前にCtrl+Cで停止します。配布作例を比較用に起動するときも同じポートを使うため、片方だけを起動します。

## 1　HTTPで空の一覧を返す

HTTPの入口はHonoで作ります。`listen` はNode.js用アダプターで3000番を開く教材の共通関数です。`work/server.ts` に次のコードを書き、起動します。

```ts
import { Hono } from 'hono'
import { listen } from '../src/http.ts'

const app = new Hono()
app.get('/api/questions', c => c.json([]))
listen(app)
```

```sh
curl -i http://127.0.0.1:3000/api/questions
```

200と `[]` を確認します。ここでPOSTを送った場合にどのルートが選ばれるかも考えてください。[作例01](../sample/01-hono-http/server.ts)

## 2　同じ一覧に質問を追加する

前のファイルに配列とPOSTルートを加えます。GETは配列を返すように変更します。`questionText` は本文のJSONを読み、文字列の前後の空白を除きます。DBに進む前に、入力検証と応答を確認します。

```ts
import { Hono } from 'hono'
import { listen, questionText } from '../src/http.ts'

const questions: { id: number; text: string }[] = []
const app = new Hono()
app.get('/api/questions', c => c.json(questions))
app.post('/api/questions', async c => {
  const text = await questionText(c)
  if (!text) return c.json({ error: '質問本文を入力してください。' }, 400)
  const question = { id: questions.length + 1, text }
  questions.push(question)
  return c.json(question, 201)
})
listen(app)
```

```sh
curl -i --json '{"text":"SQLとは？"}' http://127.0.0.1:3000/api/questions
curl -i --json '{"text":"   "}' http://127.0.0.1:3000/api/questions
curl -s http://127.0.0.1:3000/api/questions
```

201、400、1件の配列を確認します。再起動後に同じGETを送ると空に戻ります。[作例02](../sample/02-questions-api/app.ts)

## 3　HTTPの入口を保ち、保存先をSQLiteに替える

`work/server.ts` の配列をDB接続に替えます。配布されているテーブル定義、マイグレーション、クエリを再利用します。スライド29〜31ページと照合し、`store.post` の中で生成したIDがどのようにHTTPの応答に戻るか追います。

```ts
import { Hono } from 'hono'
import { listen, questionText } from '../src/http.ts'
import { openStore } from '../03-sqlite-drizzle/database.ts'

const store = openStore('data/work.sqlite')
const student = store.users.find(user => user.name === 'student')!
const app = new Hono()
app.get('/api/questions', c => c.json(store.list()))
app.post('/api/questions', async c => {
  const text = await questionText(c)
  if (!text) return c.json({ error: '質問本文を入力してください。' }, 400)
  return c.json(store.post(text, student.id), 201)
})
listen(app)
```

段階2と同じPOSTとGETを送ります。今度は再起動してもID・本文が残ります。投稿者はまだ固定です。[Drizzleのクエリ](../sample/03-sqlite-drizzle/database.ts)・[テーブル定義](../sample/03-sqlite-drizzle/schema.ts)

## 4　認証付きの質問箱で仕様を変更する

作業用サーバーを停止し、`sample/` で `npm run dev` を実行します。ここからは配布版の `04-auth/app.ts` を使います。質問は `data/step4.sqlite` に保存されます。端末に表示されたパスワードで学生としてログインし、新しい質問を1件投稿してください。

1. 33〜36ページに沿って識別子の発行、セッション照合、講師限定の更新を追います。同じ質問IDへの更新が未ログイン・学生・講師でどう分かれるかを確かめます。[役割別のcurl手順](../sample/04-auth/README.md)
2. 37〜38ページの80文字と81文字を入力し、変更前の応答を記録します。`maxQuestionLength` を80に変更します。自動再起動後は新しいパスワードでログインし、同じ入力でHTTP応答と件数を確認します。
3. `npm test` と `npm run build` を実行します。テストは配布版の各作例を対象にします。自分で作った `work/server.ts` は段階1〜3のHTTP要求で検証します。
