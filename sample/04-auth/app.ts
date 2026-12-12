import { createHash, randomBytes, timingSafeEqual } from 'node:crypto'
import { Hono } from 'hono'
import { deleteCookie, getCookie, setCookie } from 'hono/cookie'
import { logger } from 'hono/logger'
import type { Store } from '../03-sqlite-drizzle/database.ts'
import { jsonObject, questionText } from '../src/http.ts'

type User = Store['users'][number]
export type Passwords = Record<'student' | 'teacher', string>
const cookieName = 'question_session'
const lifetime = 60 * 60
export const maxQuestionLength = 200

function digest(value: string) {
  return createHash('sha256').update(value).digest()
}

export function authenticatedApp(store: Store, passwords: Passwords, publicOrigin?: string) {
  const app = new Hono<{ Variables: { user: User } }>()
  const sessions = new Map<string, { user: User; expires: number }>()
  app.use('/api/*', logger())
  app.use('/api/*', async (c, next) => {
    c.header('Cache-Control', 'no-store')
    const origin = c.req.header('Origin')
    if (
      origin &&
      origin !== (publicOrigin ?? new URL(c.req.url).origin) &&
      c.req.method !== 'GET'
    ) {
      return c.json({ error: '同じ質問箱の画面から操作してください。' }, 403)
    }
    await next()
  })

  app.post('/api/login', async (c) => {
    const { name, password } = await jsonObject(c)
    const knownAccount = name === 'student' || name === 'teacher'
    const user = store.users.find((row) => row.name === name)
    if (
      !knownAccount ||
      !user ||
      typeof password !== 'string' ||
      !timingSafeEqual(digest(password), digest(passwords[name]))
    ) {
      return c.json(
        { error: '利用者名またはパスワードを確認してください。' },
        401,
      )
    }
    for (const [key, session] of sessions) {
      if (session.expires <= Date.now()) sessions.delete(key)
    }
    const previous = getCookie(c, cookieName)
    if (previous) sessions.delete(previous)
    const token = randomBytes(32).toString('hex')
    sessions.set(token, { user, expires: Date.now() + lifetime * 1000 })
    setCookie(c, cookieName, token, {
      httpOnly: true,
      secure: Boolean(publicOrigin),
      sameSite: 'Strict',
      path: '/api',
      maxAge: lifetime,
    })
    return c.json(user)
  })

  app.use('/api/*', async (c, next) => {
    const token = getCookie(c, cookieName) ?? ''
    const session = sessions.get(token)
    if (!session || session.expires <= Date.now()) {
      sessions.delete(token)
      return c.json({ error: 'ログインしてください。' }, 401)
    }
    c.set('user', session.user)
    await next()
  })
  app.get('/api/me', (c) => c.json(c.get('user')))
  app.post('/api/logout', (c) => {
    sessions.delete(getCookie(c, cookieName)!)
    deleteCookie(c, cookieName, { path: '/api' })
    return c.body(null, 204)
  })
  app.get('/api/questions', (c) => c.json(store.list()))
  app.post('/api/questions', async (c) => {
    const text = await questionText(c)
    if (!text || Array.from(text).length > maxQuestionLength) {
      return c.json(
        { error: '質問は1〜' + maxQuestionLength + '文字で入力してください。' },
        400,
      )
    }
    return c.json(store.post(text, c.get('user').id), 201)
  })
  app.patch('/api/questions/:id/answer', (c) => {
    if (c.get('user').role !== 'teacher') {
      return c.json({ error: '回答済みにできるのは講師だけです。' }, 403)
    }
    const id = Number(c.req.param('id'))
    if (!Number.isSafeInteger(id) || id < 1)
      return c.json({ error: 'IDが不正です。' }, 400)
    const question = store.answer(id)
    return question
      ? c.json(question)
      : c.json({ error: '質問が見つかりません。' }, 404)
  })
  return app
}
