import Database from 'better-sqlite3'
import { asc, eq } from 'drizzle-orm'
import { drizzle } from 'drizzle-orm/better-sqlite3'
import { migrate } from 'drizzle-orm/better-sqlite3/migrator'
import { mkdirSync } from 'node:fs'
import { dirname } from 'node:path'
import { fileURLToPath } from 'node:url'
import { questions, users } from './schema.ts'

export const migrationsFolder = fileURLToPath(
  new URL('./migrations/', import.meta.url),
)

export function openStore(filename: string) {
  mkdirSync(dirname(filename), { recursive: true })
  const sqlite = new Database(filename)
  const db = drizzle(sqlite)
  sqlite.pragma('foreign_keys = ON')
  migrate(db, { migrationsFolder })
  db.insert(users)
    .values([
      { name: 'student', role: 'student' },
      { name: 'teacher', role: 'teacher' },
    ])
    .onConflictDoNothing()
    .run()

  return {
    users: db.select().from(users).all(),
    list: () => db.select().from(questions).orderBy(asc(questions.id)).all(),
    post(text: string, authorId: number) {
      return db.insert(questions).values({ text, authorId }).returning().get()
    },
    answer(id: number) {
      return db
        .update(questions)
        .set({ answered: true })
        .where(eq(questions.id, id))
        .returning()
        .get()
    },
    close: () => sqlite.close(),
  }
}
export type Store = ReturnType<typeof openStore>
