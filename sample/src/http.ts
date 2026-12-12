import { serve } from '@hono/node-server'
import { Hono } from 'hono'
import type { Context, Env } from 'hono'
import { logger } from 'hono/logger'

export function workshopApp() {
  const app = new Hono()
  app.use('*', logger())
  return app
}

export function listen<E extends Env>(app: Hono<E>) {
  const port = Number(process.env.PORT ?? 3000)
  serve({ fetch: app.fetch, hostname: '127.0.0.1', port }, (info) => {
    console.log('質問箱 http://127.0.0.1:' + info.port)
  })
}

export async function jsonObject(c: Context): Promise<Record<string, unknown>> {
  if (c.req.header('Content-Type')?.split(';')[0].trim() !== 'application/json')
    return {}
  const value: unknown = await c.req.json().catch(() => null)
  return value && typeof value === 'object' && !Array.isArray(value)
    ? (value as Record<string, unknown>)
    : {}
}

export async function questionText(c: Context) {
  const { text } = await jsonObject(c)
  return typeof text === 'string' ? text.trim() : ''
}
