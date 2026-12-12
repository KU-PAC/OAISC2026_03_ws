import { defineConfig } from 'drizzle-kit'

export default defineConfig({
  dialect: 'sqlite',
  schema: './03-sqlite-drizzle/schema.ts',
  out: './03-sqlite-drizzle/migrations',
})
