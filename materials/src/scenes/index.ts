import { createElement } from 'react'
import type { SceneDefinition } from '../engine/types'
import { Lesson } from '../lessons/Lesson'
import type { Page } from '../lessons/model'
import { introduction, contract, data, access } from '../lessons/foundations'
import {
  planning,
  endpoint,
  posting,
  persistence,
  authentication,
} from '../lessons/build'
import { verification, review } from '../lessons/practice'

const chapters: [string, Page[]][] = [
  ['原理編 ／ 完成例と講義の見取り図', introduction],
  ['原理編 ／ 通信　要求と応答', contract],
  ['原理編 ／ 保存　データベース', data],
  ['原理編 ／ 権限　認証と認可', access],
  ['構築編 ／ 実装の見取り図と準備', planning],
  ['構築編 ／ 通信　作例01・一覧', endpoint],
  ['構築編 ／ 通信　作例02・投稿', posting],
  ['構築編 ／ 保存　作例03・永続化', persistence],
  ['構築編 ／ 権限　作例04・認証と認可', authentication],
  ['構築編 ／ 完成したAPIの変更と検証', verification],
  ['構築編 ／ 振り返りと応用', review],
]

export const scenes: SceneDefinition[] = chapters.flatMap(([section, pages]) =>
  pages.map((page) => ({
    id: page.id,
    title: page.title,
    section,
    dark: ['title', 'finish'].includes(page.id),
    steps: page.steps.map(([title]) => title),
    component: ({ step }) => createElement(Lesson, { page, step }),
  })),
)
