import { integer, sqliteTable, text } from 'drizzle-orm/sqlite-core'

export const users = sqliteTable('users', {
  id: integer('id').primaryKey(),
  name: text('name').notNull().unique(),
  role: text('role', { enum: ['student', 'teacher'] }).notNull(),
})

export const questions = sqliteTable('questions', {
  id: integer('id').primaryKey(),
  authorId: integer('author_id')
    .notNull()
    .references(() => users.id),
  text: text('text').notNull(),
  answered: integer('answered', { mode: 'boolean' }).notNull().default(false),
})
