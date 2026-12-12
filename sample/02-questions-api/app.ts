import { questionText, workshopApp } from '../src/http.ts'

export function memoryApp() {
  const questions: { id: number; text: string }[] = []
  const app = workshopApp()
  app.get('/api/questions', (c) => c.json(questions))
  app.post('/api/questions', async (c) => {
    const text = await questionText(c)
    if (!text) return c.json({ error: '質問本文を入力してください。' }, 400)
    const question = { id: questions.length + 1, text }
    questions.push(question)
    return c.json(question, 201)
  })
  return app
}
