import { test } from 'node:test'
import assert from 'node:assert/strict'
import {
  mkdtempSync,
  mkdirSync,
  readFileSync,
  copyFileSync,
  writeFileSync,
  rmSync,
} from 'node:fs'
import { join } from 'node:path'
import { tmpdir } from 'node:os'
import Database from 'better-sqlite3'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { memoryApp } from '../02-questions-api/app.ts'
import { migrationsFolder, openStore } from '../03-sqlite-drizzle/database.ts'
import { persistentApp } from '../03-sqlite-drizzle/app.ts'
import { authenticatedApp, maxQuestionLength } from '../04-auth/app.ts'

function json(body: object, cookie = ''): RequestInit {
  return {
    method: 'POST',
    headers: { 'content-type': 'application/json', cookie },
    body: JSON.stringify(body),
  }
}
const path = '/api/questions'

test('メモリ版は空欄と不正JSONを保存せず、新しいプロセス相当のアプリでは空になる', async () => {
  const app = memoryApp()
  assert.equal(
    (await app.request(path, json({ text: '  最初の質問  ' }))).status,
    201,
  )
  assert.equal((await app.request(path, json({ text: '   ' }))).status, 400)
  assert.equal(
    (await app.request(path, { ...json({}), body: '{' })).status,
    400,
  )
  assert.deepEqual(await (await app.request(path)).json(), [
    { id: 1, text: '最初の質問' },
  ])
  assert.deepEqual(await (await memoryApp().request(path)).json(), [])
})

test('SQLite版の投稿は別の接続で読み返せる', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'questions-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'test.sqlite')
  const first = openStore(file)
  const response = await persistentApp(first).request(
    path,
    json({ text: '永続化とは？' }),
  )
  assert.equal(response.status, 201)
  const saved = await response.json()
  first.close()
  const second = openStore(file)
  try {
    assert.deepEqual(await (await persistentApp(second).request(path)).json(), [
      saved,
    ])
  } finally {
    second.close()
  }
})

test('マイグレーションは既存の質問を残し、未回答を初期値にする', (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'migration-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const migrations = join(dir, 'migrations')
  mkdirSync(join(migrations, 'meta'), { recursive: true })
  const journal = JSON.parse(
    readFileSync(join(migrationsFolder, 'meta/_journal.json'), 'utf8'),
  )
  journal.entries = journal.entries.slice(0, 1)
  writeFileSync(join(migrations, 'meta/_journal.json'), JSON.stringify(journal))
  copyFileSync(
    join(migrationsFolder, '0000_initial.sql'),
    join(migrations, '0000_initial.sql'),
  )

  const filename = join(dir, 'legacy.sqlite')
  const before = new Database(filename)
  migrate(drizzle(before), { migrationsFolder: migrations })
  before.exec("INSERT INTO users VALUES (1, 'student', 'student');")
  before.exec(
    "INSERT INTO questions (id, author_id, text) VALUES (17, 1, 'SQLとは？');",
  )
  before.close()
  const after = openStore(filename)
  try {
    assert.deepEqual(after.list(), [
      { id: 17, authorId: 1, text: 'SQLとは？', answered: false },
    ])
  } finally {
    after.close()
  }
})

test('本人の特定、権限判定、入力境界、ログアウトと回答の永続化', async (t) => {
  const dir = mkdtempSync(join(tmpdir(), 'auth-'))
  t.after(() => rmSync(dir, { recursive: true, force: true }))
  const file = join(dir, 'auth.sqlite')
  const store = openStore(file)
  const passwords = { student: 'student-test', teacher: 'teacher-test' }
  const app = authenticatedApp(store, passwords)
  async function login(name: 'student' | 'teacher') {
    const response = await app.request(
      '/api/login',
      json({ name, password: passwords[name] }),
    )
    assert.equal(response.status, 200)
    const cookie = response.headers.get('Set-Cookie')!
    assert.match(cookie, /HttpOnly/i)
    return cookie.split(';')[0]
  }
  assert.equal((await app.request(path)).status, 401)
  assert.equal(
    (
      await app.request(
        '/api/login',
        json({ name: 'teacher', password: 'wrong' }),
      )
    ).status,
    401,
  )
  const student = await login('student')
  const teacher = await login('teacher')
  const text = 'あ'.repeat(maxQuestionLength)
  const response = await app.request(
    path,
    json({ text, authorId: 999 }, student),
  )
  assert.equal(response.status, 201)
  const saved = await response.json()
  assert.equal(
    saved.authorId,
    store.users.find((row) => row.name === 'student')!.id,
  )
  assert.equal(
    (await app.request(path, json({ text: text + 'あ' }, student))).status,
    400,
  )
  assert.deepEqual(store.list(), [saved])

  const updatePath = path + '/' + saved.id + '/answer'
  const update = (cookie = '') =>
    app.request(updatePath, { method: 'PATCH', headers: { cookie } })
  assert.equal((await update()).status, 401)
  assert.equal((await update(student)).status, 403)
  assert.equal(store.list()[0].answered, false)
  assert.equal((await update(teacher)).status, 200)
  assert.equal(
    (
      await app.request(path + '/999/answer', {
        method: 'PATCH',
        headers: { cookie: teacher },
      })
    ).status,
    404,
  )
  assert.equal(
    (
      await app.request('/api/logout', {
        method: 'POST',
        headers: { cookie: student },
      })
    ).status,
    204,
  )
  assert.equal(
    (await app.request(path, { headers: { cookie: student } })).status,
    401,
  )
  store.close()
  const reopened = openStore(file)
  try {
    assert.deepEqual(reopened.list(), [{ ...saved, answered: true }])
    const restarted = authenticatedApp(reopened, passwords)
    assert.equal(
      (await restarted.request(path, { headers: { cookie: teacher } })).status,
      401,
    )
  } finally {
    reopened.close()
  }
})
