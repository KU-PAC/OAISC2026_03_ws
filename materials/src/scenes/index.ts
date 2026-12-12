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
import { verification } from '../lessons/practice'

const chapters: [string, Page[]][] = [
  ['原理編 ／ 質問箱の設計', introduction],
  ['原理編 ／ API契約', contract],
  ['原理編 ／ データ設計', data],
  ['原理編 ／ アクセス制御と仕様', access],
  ['構築編 ／ 設計から実装へ', planning],
  ['構築編 ／ 作例01　HTTP応答', endpoint],
  ['構築編 ／ 作例02　投稿', posting],
  ['構築編 ／ 作例03　永続化', persistence],
  ['構築編 ／ 作例04　認証と認可', authentication],
  ['構築編 ／ 仕様変更とテスト', verification],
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
