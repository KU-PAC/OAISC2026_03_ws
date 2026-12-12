import { listen } from '../src/http.ts'
import { memoryApp } from './app.ts'

listen(memoryApp())
