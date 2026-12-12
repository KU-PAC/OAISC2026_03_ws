import { listen, workshopApp } from '../src/http.ts'

const app = workshopApp()
app.get('/api/questions', (c) => c.json([]))
listen(app)
