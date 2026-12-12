import { randomBytes } from 'node:crypto'
import { serveStatic } from '@hono/node-server/serve-static'
import { openStore } from '../03-sqlite-drizzle/database.ts'
import { listen } from '../src/http.ts'
import { authenticatedApp } from './app.ts'

const passwords = {
  student: randomBytes(9).toString('base64url'),
  teacher: randomBytes(9).toString('base64url'),
}
const store = openStore(process.env.DB_FILE ?? 'data/step4.sqlite')
const app = authenticatedApp(store, passwords)
app.use('/*', serveStatic({ root: './web/dist' }))
console.log('この起動中のローカル実習用パスワード', passwords)
listen(app)
