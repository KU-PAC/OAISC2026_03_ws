import { Slide } from '../components/Slide'
import { StudioAttendance, WorkshopAttendance } from '../scenes/Attendance'
import type { Evidence, Page } from './model'
import { Mechanism } from './Mechanism'
import './lessons.css'

const resources = [
  [
    'Node.js 入門',
    'https://nodejs.org/en/learn/getting-started/introduction-to-nodejs',
  ],
  ['Hono と Node.js', 'https://hono.dev/docs/getting-started/nodejs'],
  ['Hono のルーティング', 'https://hono.dev/docs/api/routing'],
  ['Hono のミドルウェア', 'https://hono.dev/docs/concepts/middleware'],
  ['Drizzle と SQLite', 'https://orm.drizzle.team/docs/get-started-sqlite'],
  ['Drizzle のスキーマ定義', 'https://orm.drizzle.team/docs/sql-schema-declaration'],
  ['マイグレーション', 'https://orm.drizzle.team/docs/migrations'],
  ['SQLite の用途', 'https://sqlite.org/whentouse.html'],
]

function Exhibit({
  value,
}: {
  value: Exclude<Evidence, { visual: unknown } | { file: string } | { attendance: unknown }>
}) {
  if (typeof value === 'string')
    return (
      <pre className="lesson-code">
        <code>{value}</code>
      </pre>
    )
  if (Array.isArray(value))
    return (
      <ol className="lesson-sequence">
        {value.map((item) => (
          <li key={item}>{item}</li>
        ))}
      </ol>
    )
  return (
    <table className="lesson-table">
      <thead>
        <tr>
          {value.columns.map((col) => (
            <th scope="col" key={col}>
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {value.rows.map((row, i) => (
          <tr key={i}>
            {row.map((cell, j) => (
              <td key={j}>{cell}</td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Lesson({ page, step }: { page: Page; step: number }) {
  const [title, detail, evidence] = page.steps[step]
  if (typeof evidence === 'object' && 'attendance' in evidence) {
    const Attendance = evidence.attendance === 'workshop' ? WorkshopAttendance : StudioAttendance
    return <Attendance lead={detail} />
  }
  if (typeof evidence === 'object' && 'visual' in evidence) {
    return (
      <Slide
        title={page.title}
        lead={page.lead}
        className="backend-lesson mechanism-slide"
      >
        <figure className="mechanism-figure" aria-label={page.label}>
          <div className="figure-surface">
            <Mechanism visual={evidence.visual} />
          </div>
          <figcaption>
            <strong>{title}</strong>
            <span>{detail}</span>
          </figcaption>
        </figure>
        {evidence.code && (
          <pre className="figure-code">
            <code>{evidence.code}</code>
          </pre>
        )}
      </Slide>
    )
  }
  if (typeof evidence === 'object' && 'file' in evidence) {
    return (
      <Slide
        title={page.title}
        lead={page.lead}
        className="backend-lesson construction-slide"
      >
        <div className="construction">
          <section className="construction-listing">
            <h2>{evidence.file}</h2>
            <pre>
              <code>{evidence.code}</code>
            </pre>
          </section>
          <section className="construction-reading">
            <h2>{title}</h2>
            <p>{detail}</p>
            <p className="construction-observation">{evidence.observation}</p>
            {page.id === 'setup-db' && step === 0 && (
              <a
                className="lesson-link"
                href="http://127.0.0.1:3000"
                target="_blank"
                rel="noreferrer"
              >
                手元の質問箱を開く ↗
              </a>
            )}
          </section>
        </div>
      </Slide>
    )
  }
  return (
    <Slide
      title={page.title}
      lead={page.lead}
      className={'backend-lesson lesson-' + page.id}
    >
      <div className="lesson-columns">
        <section className="lesson-explanation">
          <h2>{title}</h2>
          <p>{detail}</p>
        </section>
        <section className="lesson-exhibit" aria-label={page.label}>
          <h2>{page.label}</h2>
          {page.id === 'references' ? (
            <div className="lesson-resources">
              {resources.map(([name, href]) => (
                <a key={href} href={href} target="_blank" rel="noreferrer">
                  {name} ↗
                </a>
              ))}
            </div>
          ) : (
            <Exhibit value={evidence} />
          )}
        </section>
      </div>
    </Slide>
  )
}
