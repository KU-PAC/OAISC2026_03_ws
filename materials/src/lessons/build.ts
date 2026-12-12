import { page, listing } from './model'
import { diagram, grid, sequence, sheets } from './figures'

const submission = sequence(
  ['学生の端末', 'Honoと投稿処理', 'Drizzle ORM', 'SQLite'],
  [
    [0, 1, 'POST 質問本文'],
    [1, 2, '投稿者ID・本文'],
    [2, 3, 'INSERT'],
    [3, 2, '追加した行'],
    [2, 1, 'ID付きの質問'],
    [1, 0, '201 と質問'],
  ],
)
const terminal = (code: string, result: string) =>
  listing('ターミナル · sample/', code, result)
const base = 'http://127.0.0.1:3000/api/questions'
const migrationColumns = ['id', 'author_id', 'text', 'answered']
const old = ['17', '1', 'SQLとは？']
export const planning = [
  page(
    'handoff',
    '設計した質問箱を実装する',
    '配布リポジトリをVS Codeで開き、四つの作例の完了条件を確認する。',
    '4段階の開発',
    [
      'チェックアウト・スタジオ登録・チェックイン',
      '左から順にワークショップをチェックアウトし、スタジオに登録してチェックインしてください。',
      { attendance: 'studio' },
    ],
    [
      '実装の順序',
      '最初に通信を通す。次に投稿、永続化、権限を一つずつ追加し、各段階で前半の仕様と照合する。',
      diagram(
        sheets([
          grid(
            '作例と完了条件',
            ['作例', '原理編の設計', '追加する処理', '動作で確かめること'],
            [
              ['01', '通信', '空の一覧を返す', 'GETで200と空配列'],
              ['02', '通信', '投稿を受け付ける', '201とID、不正入力は400'],
              ['03', '保存', 'DBに保存する', '再起動後も同じID'],
              [
                '04',
                '権限',
                'ログインと権限を確認する',
                '学生は更新不可、講師は更新可',
              ],
            ],
          ),
        ]),
      ),
    ],
  ),
  page(
    'stack',
    '一つの投稿を、どの技術が処理するか',
    '完成版でログイン済みの学生が質問を1件送る。端末からの要求が、サーバーで動くコードとデータベースを通る順に追う。',
    '完成版の投稿経路',
    [
      '要求を受ける',
      'Node.jsがサーバーのプログラムを動かす。WebフレームワークのHonoはメソッドとパスで処理を選ぶ。作例04では共通の認証処理を通ってから投稿処理に入る。',
      diagram(submission(1)),
    ],
    [
      '質問を保存する',
      '投稿処理が本文を検査し、本人確認で得た投稿者IDと一緒に渡す。Drizzle ORMがSQLを組み立て、SQLiteが質問をファイルに記録する。',
      diagram(submission(3)),
    ],
    [
      '保存結果を返す',
      'SQLiteが割り当てたIDを含む行を、Drizzleがコードで扱う値に戻す。投稿処理が201と質問を返すので、学生はどの投稿が受理されたか分かる。',
      diagram(submission(6)),
    ],
  ),
  page(
    'setup',
    '開発環境と観察する場所',
    '一つ目の端末でサーバーを動かし、二つ目の端末でHTTPを送る。',
    '実習の準備',
    [
      '取得と準備',
      '配布されたリポジトリをクローンしてルートを開く。sampleに移動し、Node.js 22.12以上の対応LTSで依存を導入する。',
      listing(
        'ターミナル · リポジトリのルート',
        'cd sample\nnode --version\nnpm ci',
        '以降のコマンドはsampleディレクトリから実行する。',
      ),
    ],
    [
      '読むファイル',
      '各作例のserver.tsが起動の入口。02以降はルート定義と起動処理を分けている。',
      listing(
        'sample/',
        '01-hono-http/server.ts\n02-questions-api/app.ts\n03-sqlite-drizzle/schema.ts\n04-auth/app.ts',
        'APIの振る舞いを変えたらtest/questions.test.tsで確認する。',
      ),
    ],
    [
      '実行の切り替え',
      '配布例は下のコマンドで起動する。自分で組む場合はmaterials/lab.mdを開き、work/server.tsに同じ順序で実装する。',
      terminal(
        'npm run step:1',
        '起動後は別の端末で要求を送る。次の段階へ移る前にCtrl+Cで止める。',
      ),
    ],
  ),
]
export const endpoint = [
  page(
    'endpoint',
    '作例01　なぜWebフレームワークを使うのか',
    '一覧を取得するGETと投稿するPOSTは同じパスを使う。要求を正しい関数に振り分ける仕事を、同じGETの二つの書き方で比べる。',
    '最小のAPI',
    [
      '自分で振り分ける場合',
      '要求を受け取った関数でメソッドとパスを比較する。操作が増えると分岐が増え、どこでログを取り、どの処理に認証をかけるかも自分で管理する。',
      listing(
        '標準のRequestを受け取る関数の抜粋',
        "const path = new URL(request.url).pathname\nif (request.method === 'GET' && path === '/api/questions') {\n  return Response.json([])\n}",
        'メソッドとパスの組を見て、該当する処理を呼ぶ部分がルーティング。',
      ),
    ],
    [
      'ルートを登録',
      'Honoでは「メソッド・パス・処理」を組にして登録する。ルート共通の処理はミドルウェアにまとめられる。作例ではworkshopApp()で全ルートにログを設定している。',
      listing(
        '01-hono-http/server.ts',
        "const app = workshopApp()\napp.get('/api/questions', (c) => c.json([]))\nlisten(app)",
        'Honoが一致する関数を呼び、c.jsonがJSON応答を作る。何を返すか、空の投稿をどう扱うかは各ルートで決める。',
      ),
    ],
    [
      'ネットワークに接続',
      'Node.js用アダプターがHTTP要求を受け、Honoのapp.fetchへ渡す。',
      listing(
        'src/http.ts · listen',
        "serve({ fetch: app.fetch, hostname: '127.0.0.1', port })",
        'ポートの既定値は3000。同じPCの別の端末から接続できる。',
      ),
    ],
    [
      '一往復を追う',
      'ハンドラーが返したResponseを、アダプターがHTTP応答として送る。',
      diagram(
        sequence(
          ['curl', 'Node.jsアダプター', 'Hono'],
          [
            [0, 1, 'GET /api/questions'],
            [1, 2, 'app.fetch(request)'],
            [2, 1, 'Response'],
            [1, 0, '200 と []'],
          ],
        )(4),
      ),
    ],
  ),
  page(
    'check-endpoint',
    'GETが通ったことを何で判断するか',
    '二つ目の端末で、正常な要求とパスを変えた要求を送る。',
    '作例01の動作確認',
    [
      '成功時',
      '-iを付けてステータス、Content-Type、本文を見る。三つが設計どおりかを照合する。',
      terminal('curl -i ' + base, '200 OK、application/json、[] が返る。'),
    ],
    [
      '問題の切り分け',
      '未登録のパスに送る。404ならサーバーには届いている。接続失敗なら起動状態とポートを調べる。',
      terminal(
        'curl -i http://127.0.0.1:3000/api/missing',
        'サーバーのログにもGET /api/missingと404が残る。',
      ),
    ],
    [
      '次の変更',
      'いまは固定値の[]を返す。質問を投稿した後、同じGETで受け付けた質問を読むには、要求間で配列を共有する。',
      listing(
        '作例01 → 作例02',
        'c.json([])\n    ↓\nc.json(questions)',
        '次の作例ではGETのパスを保ったまま、POSTと配列を加える。',
      ),
    ],
  ),
]

export const posting = [
  page(
    'build-post',
    '作例02　POSTで配列に1件追加する',
    'server.tsから作るアプリが配列を保持する。GETとPOSTの両方が同じ配列を参照する。',
    'POSTの実装',
    [
      '入力の取り出し',
      'src/http.tsのquestionTextがJSON本文を読み、文字列の前後の空白を除く。TypeScriptの型は、受信したJSONそのものを検査しない。',
      listing(
        'src/http.ts · questionText',
        "const { text } = await jsonObject(c)\nreturn typeof text === 'string' ? text.trim() : ''",
        '数値や空白だけの入力では空文字になる。',
      ),
    ],
    [
      '保存前の分岐',
      'POSTハンドラーの先頭で本文を検証する。空ならその場で400を返す。',
      listing(
        '02-questions-api/app.ts',
        "const text = await questionText(c)\nif (!text) return c.json({ error: '質問本文を入力してください。' }, 400)",
        '400の経路はquestions.pushに到達しない。',
      ),
    ],
    [
      '応答の作成',
      '有効な本文ならIDを割り当てて配列に追加し、その1件を201で返す。',
      listing(
        '02-questions-api/app.ts',
        'const question = { id: questions.length + 1, text }\nquestions.push(question)\nreturn c.json(question, 201)',
        'この作例には削除操作がなく、最初の投稿のIDは1。',
      ),
    ],
  ),
  page(
    'check-post',
    'POSTとGETを組み合わせて確かめる',
    '作例01を停止し、npm run step:2 を起動する。初期状態の配列は空。',
    '作例02の動作確認',
    [
      '有効な投稿',
      '本文を1件送り、201で返ったIDを控える。一覧にも同じIDと本文があることを確認する。',
      terminal(
        'curl -i --json \'{"text":"SQLとは？"}\' ' + base + '\ncurl -s ' + base,
        '最初のPOSTは201。続くGETの配列には1件だけ入る。',
      ),
    ],
    [
      '空白の投稿',
      '前半で予測した空白3個を送る。応答を見た後、同じGETで件数を確かめる。',
      terminal(
        'curl -i --json \'{"text":"   "}\' ' + base + '\ncurl -s ' + base,
        '400。最初の1件だけが残る。',
      ),
    ],
    [
      '再起動',
      'Ctrl+Cで停止して作例02を再起動する。再度GETすると質問が消えている。次はPOSTの保存先をDBに変える。',
      terminal(
        'npm run step:2\n# 別の端末\ncurl -s ' + base,
        '200と[]。通信と入力検証は動くが、永続化の条件は満たしていない。',
      ),
    ],
  ),
]

const persist = sequence(
  ['Hono', 'Drizzle ORM', 'SQLite'],
  [
    [0, 1, 'store.post(text, authorId)'],
    [1, 2, 'INSERT … RETURNING'],
    [2, 1, '新しく作成した行'],
    [1, 0, 'ID付きの質問'],
  ],
)
export const persistence = [
  page(
    'schema',
    '作例03　質問の設計をスキーマに写す',
    'ORM（オブジェクト関係マッピング）は、コードの値とデータベースの行・列を対応づける仕組み。質問1件の対応をDrizzleで定義する。',
    '質問テーブルの定義',
    [
      '識別子',
      'idを整数の主キー、textを必須の文字列にする。',
      listing(
        '03-sqlite-drizzle/schema.ts',
        "id: integer('id').primaryKey(),\ntext: text('text').notNull(),",
        'アプリの入力検証とDBの列制約はそれぞれの位置で働く。',
      ),
    ],
    [
      '投稿者との関係',
      'TypeScript側のauthorIdをDB側のauthor_idに対応づける。外部キーの参照先はusers.id。',
      listing(
        '03-sqlite-drizzle/schema.ts',
        "authorId: integer('author_id')\n  .notNull()\n  .references(() => users.id),",
        'database.tsで接続ごとにforeign_keysをONにして参照を検査する。',
      ),
    ],
    [
      '回答状態',
      'SQLを直接扱うと、回答状態を読み書きするたびに整数と真偽値の対応を考える必要がある。Drizzleは定義した列のモードに従い、読み書きの両方向で変換する。',
      listing(
        '03-sqlite-drizzle/schema.ts',
        "answered: integer('answered', { mode: 'boolean' })\n  .notNull()\n  .default(false),",
        'DBの0はfalse、1はtrueとして読める。新規投稿は既定値のfalse（未回答）から始まる。',
      ),
    ],
  ),
  page(
    'store',
    'なぜORMを使うのか ─ 同じ投稿をSQLとDrizzleで書く',
    '作例02の配列をSQLiteに替える。POSTの入口と201の応答を保ったまま、投稿者と本文を1行に保存する。',
    '永続化の実装',
    [
      '接続',
      'better-sqlite3でファイルを開き、接続をDrizzleに渡す。作例03では投稿者を教材用の学生に固定する。',
      listing(
        '03-sqlite-drizzle/database.ts',
        'const sqlite = new Database(filename)\nconst db = drizzle(sqlite)',
        '既定の保存先はdata/step3.sqlite。次の段階で投稿者をセッションから取得する。',
      ),
    ],
    [
      'SQLを直接書く場合',
      'パラメーターに本文と投稿者IDを渡す。SQLiteから返る列名はauthor_id。アプリがauthorIdを使うには、列に別名を付けるか、取得した行を変換する。',
      listing(
        '同じ書き込みを表すSQL',
        'INSERT INTO questions (text, author_id)\nVALUES (?, ?)\nRETURNING id, text, author_id, answered;',
        'RETURNINGで追加した行を取得する。answeredは初期値の0で返る。',
      ),
    ],
    [
      '書き込み',
      'Drizzleは列定義を使ってINSERTを組み立て、結果を変換する。authorIdに文字列を渡すとTypeScriptの型検査で分かる。実際に届いた本文は投稿処理で検証する。',
      diagram(
        persist(4),
        'db.insert(questions).values({ text, authorId }).returning().get()',
      ),
    ],
    [
      '読み取り',
      '一覧のルートはstore.list()を呼ぶ。selectで行を読み、orderByでID順に並べる。',
      listing(
        '03-sqlite-drizzle/database.ts',
        'db.select().from(questions)\n  .orderBy(asc(questions.id)).all()',
        'GETの利用者には、これまでと同じくJSON配列が返る。',
      ),
    ],
  ),
  page(
    'migration',
    '変更SQLを適用し、既存の質問を残す',
    '回答状態の追加を例に、スキーマ定義の編集、SQLの生成、DBへの適用を分けて追う。',
    '作例03のマイグレーション',
    [
      '適用前',
      '初期SQLで作った表に、すでに質問17があるとする。',
      diagram(
        sheets([grid('questions', migrationColumns.slice(0, 3), [old])]),
        '03-sqlite-drizzle/migrations/0000_initial.sql',
      ),
    ],
    [
      'SQLを生成',
      '定義を変更したらDrizzle Kitで差分を生成する。この時点では稼働中の表は変わらない。教材には生成したSQLを同梱している。',
      diagram(
        sheets([grid('questions', migrationColumns.slice(0, 3), [old])]),
        'npm run db:generate\nALTER TABLE questions ADD answered integer DEFAULT false NOT NULL;',
      ),
    ],
    [
      '未適用分を実行',
      'openStoreでmigrateを実行する。質問17のIDと本文を保ち、新しい列から0を読み取れる。',
      diagram(
        sheets([
          grid('questions', migrationColumns, [[...old, '0']], { col: 3 }),
        ]),
        'migrate(db, { migrationsFolder })',
      ),
    ],
  ),
  page(
    'check-store',
    '同じ再起動実験で保存先の差を確かめる',
    '作例02を停止し、作例03を起動する。比較条件は同じPOSTとGET。変えるのは保存先。',
    '作例03の動作確認',
    [
      '起動して投稿',
      '起動時にマイグレーションを適用する。質問を投稿し、実際に返ったIDを控える。',
      terminal(
        'npm run step:3\n# 別の端末\ncurl -i --json \'{"text":"SQLとは？"}\' ' +
          base,
        '201。応答にid・authorId・text・answeredが含まれる。',
      ),
    ],
    [
      '再起動して取得',
      'Ctrl+Cで止め、同じディレクトリで同じ作例を起動し直す。',
      terminal(
        'npm run step:3\n# 別の端末\ncurl -s ' + base,
        'GETの一覧に、停止前と同じID・本文が残る。',
      ),
    ],
    [
      '次の変更',
      '保存先の条件は満たした。現在は全投稿が固定の学生に紐づく。ログインした本人のIDで記録できるようにする。',
      listing(
        '03-sqlite-drizzle/app.ts → 04-auth/app.ts',
        "store.post(text, student.id)\n    ↓\nstore.post(text, c.get('user').id)",
        '必要になるのは、各リクエストから利用者を特定する処理。',
      ),
    ],
  ),
]

const cookieTrip = sequence(
  ['ブラウザ', 'Hono', 'セッション表'],
  [
    [0, 1, 'POST /api/login'],
    [1, 2, 'token → user, expires'],
    [1, 0, 'Set-Cookie'],
    [0, 1, 'GET /api/me + Cookie'],
    [1, 2, 'sessions.get(token)'],
    [1, 0, '200 と user'],
  ],
)
export const authentication = [
  page(
    'setup-db',
    '作例04　ログイン時にセッションを発行する',
    '作例03を停止する。完成版は別のDBを使うので、新しく質問を1件投稿してIDを控える。',
    'ログイン処理',
    [
      '起動してログイン',
      'npm run devを実行し、端末に表示されたstudent用パスワードでログインする。作業中はこの端末を開いたままにする。',
      terminal(
        'npm run dev',
        '完成版のDBはdata/step4.sqlite。学生と講師のパスワードは起動ごとに変わる。',
      ),
    ],
    [
      '識別子を発行',
      '資格情報を確認したら、ランダムなセッションIDを生成し、利用者と有効期限をメモリに記録する。',
      listing(
        '04-auth/app.ts · POST /api/login',
        "const token = randomBytes(32).toString('hex')\nsessions.set(token, { user, expires: Date.now() + lifetime * 1000 })",
        'ブラウザに返すCookieはIDを持ち、利用者の役割はサーバーで保持する。',
      ),
    ],
    [
      '次の要求',
      'setCookieで発行したIDが次のAPI要求に付く。再起動時はセッションが消え、質問の行は残る。',
      diagram(
        cookieTrip(6),
        'Cookie名  question_session     対象  /api     有効期限  1時間',
      ),
    ],
  ),
  page(
    'middleware',
    'Honoのミドルウェアで本人を特定する',
    '一覧・投稿・更新はすべて本人確認が必要。ログイン用ルートの後でミドルウェアを一度登録し、三つのハンドラーで同じ確認を共有する。',
    'セッションの検証',
    [
      'セッションを検索',
      'Cookieから識別子を取り出し、ログイン時に作ったMapを引く。',
      listing(
        '04-auth/app.ts · /api/*',
        "const token = getCookie(c, cookieName) ?? ''\nconst session = sessions.get(token)",
        '対応する記録がない、または期限切れなら401を返して終了する。',
      ),
    ],
    [
      '後続に渡す',
      '本人を確認できたら、利用者をこのリクエストのContextに格納する。next()が次の処理を呼ぶ。',
      listing(
        '04-auth/app.ts · /api/*',
        "c.set('user', session.user)\nawait next()",
        '同じPOST要求でも、セッションが違えばContextのuserが変わる。',
      ),
    ],
    [
      '投稿者を決める',
      'POSTのハンドラーはContextにある利用者IDで保存する。投稿時にブラウザから送られたauthorIdは使わない。',
      listing(
        '04-auth/app.ts · POST /api/questions',
        "return c.json(store.post(text, c.get('user').id), 201)",
        '学生で投稿し、201と新しい質問ID、ログインした学生のauthorIdを確認する。',
      ),
    ],
  ),
  page(
    'build-answer',
    '講師だけが回答状態を更新できるようにする',
    '前半の権限表をPATCHルートに移す。確認の順序は「役割 → 対象ID → 更新」。',
    'PATCHの実装',
    [
      '役割の検査',
      'Contextの利用者が講師かを判定する。学生ならDBを呼ぶ前に戻る。',
      listing(
        '04-auth/app.ts · PATCH /api/questions/:id/answer',
        "if (c.get('user').role !== 'teacher') {\n  return c.json({ error: '回答済みにできるのは講師だけです。' }, 403)\n}",
        '学生の操作を拒否した後、同じ質問のansweredはfalseのまま。',
      ),
    ],
    [
      '対象の指定',
      'HonoがURLの:idに一致した値を文字列で渡す。数値に変換し、正の安全な整数かを調べる。',
      listing(
        '04-auth/app.ts · PATCH',
        "const id = Number(c.req.param('id'))\nif (!Number.isSafeInteger(id) || id < 1) …",
        '不正なIDは400。正しい形式でも該当する質問がなければ404。',
      ),
    ],
    [
      '行を更新',
      'whereに主キーの条件を付け、更新後の行を返す。',
      listing(
        '03-sqlite-drizzle/database.ts · answer',
        'db.update(questions).set({ answered: true })\n  .where(eq(questions.id, id)).returning().get()',
        '講師で同じIDを更新し、GETの結果でもansweredがtrueかを確かめる。',
      ),
    ],
  ),
  page(
    'authorization-test',
    '同じ質問の更新を3条件で検証する',
    '未回答の質問を1件用意し、この順にPATCHする。Cookieを分けるcurlの手順はsample/04-auth/README.mdにある。',
    '作例04の受け入れテスト',
    [
      '未ログイン',
      'Cookieを送らずにPATCHする。認証ミドルウェアで停止する。',
      diagram({ kind: 'auth', role: 0 }, '期待値　401　／　answered: false'),
    ],
    [
      '学生',
      '同じ質問IDに学生のCookieでPATCHする。講師が一覧を読み直して未回答であることを確かめる。',
      diagram({ kind: 'auth', role: 1 }, '期待値　403　／　answered: false'),
    ],
    [
      '講師',
      '講師で更新する。画面から再取得し、同じIDと本文で回答済みになったことを確認する。',
      diagram({ kind: 'auth', role: 2 }, '期待値　200　／　answered: true'),
    ],
  ),
]
