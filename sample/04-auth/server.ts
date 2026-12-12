import { randomBytes } from 'node:crypto'
import { serveStatic } from '@hono/node-server/serve-static'
import { openStore } from '../03-sqlite-drizzle/database.ts'
import { listen } from '../src/http.ts'
import { authenticatedApp } from './app.ts'

const publicOrigin = process.env.PUBLIC_ORIGIN
const student = process.env.STUDENT_PASSWORD
const teacher = process.env.TEACHER_PASSWORD
if (publicOrigin && (!student || !teacher || student === teacher || new URL(publicOrigin).protocol !== 'https:')) {
  throw new Error('公開環境にはHTTPSのオリジンと役割別のパスワードが必要です。')
}
const passwords = {
  student: student ?? randomBytes(9).toString('base64url'),
  teacher: teacher ?? randomBytes(9).toString('base64url'),
}
const store = openStore(process.env.DB_FILE ?? 'data/step4.sqlite')
const app = authenticatedApp(store, passwords, publicOrigin)
app.use('/*', serveStatic({ root: './web/dist' }))
if (!student && !teacher) console.log('この起動中のローカル実習用パスワード', passwords)
listen(app)
