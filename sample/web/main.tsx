import React, { useEffect, useState, type FormEvent } from 'react'
import { createRoot } from 'react-dom/client'
import './style.css'

type User = { name: string; role: 'student' | 'teacher' }
type Question = { id: number; text: string; answered: boolean }
const roleNames = { student: '学生', teacher: '講師' }

function QuestionBox() {
  const [user, setUser] = useState<User | null>(null)
  const [questions, setQuestions] = useState<Question[]>([])
  const [busy, setBusy] = useState(true)
  const [message, setMessage] = useState('')
  const [text, setText] = useState('')

  async function request(path: string, method = 'GET', body?: object) {
    const response = await fetch('/api/' + path, {
      method,
      headers: body ? { 'Content-Type': 'application/json' } : {},
      body: body ? JSON.stringify(body) : undefined,
    })
    if (response.status === 204) return null
    const data = await response.json()
    if (!response.ok) {
      if (response.status === 401) {
        setUser(null)
        setQuestions([])
      }
      throw new Error(response.status + ' ' + data.error)
    }
    return data
  }

  async function act(action: () => Promise<void>) {
    setBusy(true)
    setMessage('')
    try {
      await action()
    } catch (error) {
      setMessage(
        error instanceof Error ? error.message : '通信に失敗しました。',
      )
    } finally {
      setBusy(false)
    }
  }
  const refresh = async () => setQuestions(await request('questions'))
  useEffect(() => {
    void act(async () => {
      const response = await fetch('/api/me')
      if (response.status === 401) return
      if (!response.ok) throw new Error('ログイン状態を確認できません。')
      setUser(await response.json())
      await refresh()
    })
  }, [])

  function login(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const fields = new FormData(event.currentTarget)
    void act(async () => {
      setUser(await request('login', 'POST', Object.fromEntries(fields)))
      await refresh()
    })
  }
  function post(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    void act(async () => {
      await request('questions', 'POST', { text })
      setText('')
      await refresh()
      setMessage('質問を投稿しました。')
    })
  }
  return (
    <main>
      <header>
        <h1>授業の質問箱</h1>
        {user && (
          <button
            disabled={busy}
            onClick={() =>
              void act(async () => {
                await request('logout', 'POST')
                setUser(null)
                setQuestions([])
                setText('')
              })
            }
          >
            {roleNames[user.role]} · ログアウト
          </button>
        )}
      </header>
      {!user ? (
        <section className="login">
          <h2>ログイン</h2>
          <p>
            講師から案内されたパスワードを入力してください。手元で実行している場合は、起動した端末に表示されます。
          </p>
          <form onSubmit={login}>
            <label>
              利用者
              <select name="name">
                <option value="student">学生</option>
                <option value="teacher">講師</option>
              </select>
            </label>
            <label>
              パスワード
              <input
                type="password"
                name="password"
                required
                autoComplete="current-password"
              />
            </label>
            <button className="primary" disabled={busy}>
              ログインする
            </button>
          </form>
        </section>
      ) : (
        <>
          <section>
            <h2>質問を投稿</h2>
            <form onSubmit={post}>
              <label htmlFor="question">質問本文</label>
              <textarea
                id="question"
                required
                rows={3}
                value={text}
                onChange={(e) => setText(e.target.value)}
              />
              <button className="primary" disabled={busy}>
                投稿する
              </button>
            </form>
          </section>
          <section>
            <div className="heading">
              <h2>
                質問一覧 <small>{questions.length}件</small>
              </h2>
              <button disabled={busy} onClick={() => void act(refresh)}>
                再取得
              </button>
            </div>
            {questions.length === 0 && <p>質問はまだありません。</p>}
            <ol>
              {questions.map((q) => (
                <li key={q.id}>
                  <div className="meta">
                    <span>質問 #{q.id}</span>
                    <strong>{q.answered ? '回答済み' : '未回答'}</strong>
                  </div>
                  <p>{q.text}</p>
                  {user.role === 'teacher' && !q.answered && (
                    <button
                      disabled={busy}
                      onClick={() =>
                        void act(async () => {
                          await request(
                            'questions/' + q.id + '/answer',
                            'PATCH',
                          )
                          await refresh()
                          setMessage('回答済みにしました。')
                        })
                      }
                    >
                      回答済みにする
                    </button>
                  )}
                </li>
              ))}
            </ol>
          </section>
        </>
      )}
      <p className="status" role="status">
        {message}
      </p>
    </main>
  )
}
createRoot(document.getElementById('root')!).render(<QuestionBox />)
