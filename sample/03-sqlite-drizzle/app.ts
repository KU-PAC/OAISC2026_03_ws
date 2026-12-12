import { questionText, workshopApp } from '../src/http.ts'
import type { Store } from './database.ts'

export function persistentApp(store: Store) {
  const app = workshopApp()
  // この段階ではログインを導入せず、投稿者を教材用の学生に固定する。
  const student = store.users.find((user) => user.name === 'student')!
  app.get('/api/questions', (c) => c.json(store.list()))
  app.post('/api/questions', async (c) => {
    const text = await questionText(c)
    if (!text) return c.json({ error: '質問本文を入力してください。' }, 400)
    return c.json(store.post(text, student.id), 201)
  })
  return app
}
