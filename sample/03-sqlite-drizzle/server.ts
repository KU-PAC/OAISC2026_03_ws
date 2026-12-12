import { listen } from '../src/http.ts'
import { persistentApp } from './app.ts'
import { openStore } from './database.ts'

listen(persistentApp(openStore(process.env.DB_FILE ?? 'data/step3.sqlite')))
