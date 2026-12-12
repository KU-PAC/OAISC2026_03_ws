import { useId, useLayoutEffect, useRef } from 'react'
import type { Grid, Visual } from './figures'

function Arrowhead({ id }: { id: string }) {
  return (
    <defs>
      <marker
        id={id}
        viewBox="0 0 10 10"
        refX="9"
        refY="5"
        markerWidth="5"
        markerHeight="5"
        orient="auto-start-reverse"
      >
        <path d="M0 0L10 5L0 10Z" fill="context-stroke" />
      </marker>
    </defs>
  )
}

function Sequence({
  actors,
  messages,
  visible,
}: Extract<Visual, { kind: 'sequence' }>) {
  const marker = useId()
  const previous = useRef({ messages, visible: 0 })
  const from =
    previous.current.messages === messages ? previous.current.visible : 0
  useLayoutEffect(() => {
    previous.current = { messages, visible }
  }, [messages, visible])
  const center = (i: number) => 165 + i * (1170 / (actors.length - 1))
  const lineGap = messages.length > 4 ? 47 : 58
  const height = 90 + messages.length * lineGap
  return (
    <svg
      className="tech-sequence"
      viewBox={`0 0 1500 ${height}`}
      role="img"
      aria-label={messages
        .slice(0, visible)
        .map(([a, b, label]) => actors[a] + 'から' + actors[b] + 'へ ' + label)
        .join('。')}
    >
      <Arrowhead id={marker} />
      {actors.map((actor, i) => (
        <g key={actor}>
          <line
            className="lifeline"
            x1={center(i)}
            x2={center(i)}
            y1="57"
            y2={height - 5}
          />
          <rect
            className="node-head"
            x={center(i) - 150}
            y="5"
            width="300"
            height="52"
            rx="4"
          />
          <text className="node-name" x={center(i)} y="40">
            {actor}
          </text>
        </g>
      ))}
      {messages.slice(0, visible).map(([a, b, label], i) => {
        const y = 101 + i * lineGap
        return (
          <g
            key={i + label}
            className={i === visible - 1 ? 'signal current' : 'signal'}
          >
            <text x={(center(a) + center(b)) / 2} y={y - 10}>
              {label}
            </text>
            <path
              style={{ animationDelay: Math.max(0, i - from) * 110 + 'ms' }}
              d={`M${center(a)} ${y} H${center(b)}`}
              pathLength="1"
              markerEnd={`url(#${marker})`}
            />
          </g>
        )
      })}
    </svg>
  )
}

function Box({
  x,
  y,
  label,
  active = false,
  width = 245,
}: {
  x: number
  y: number
  label: string
  active?: boolean
  width?: number
}) {
  return (
    <g className={'flow-box' + (active ? ' active' : '')}>
      <rect x={x} y={y} width={width} height="65" rx="5" />
      <text x={x + width / 2} y={y + 41}>
        {label}
      </text>
    </g>
  )
}

function Edge({ d, active, end }: { d: string; active: boolean; end: string }) {
  return (
    <path
      className={'branch-edge' + (active ? ' active' : '')}
      d={d}
      pathLength="1"
      markerEnd={`url(#${end})`}
    />
  )
}

function Decision({
  input,
  decision,
  outputs,
  selected,
}: Extract<Visual, { kind: 'choices' }>) {
  const marker = useId()
  const y = (i: number) => 10 + i * 101
  return (
    <svg
      className="tech-branch"
      viewBox="0 0 1500 300"
      role="img"
      aria-label={[input, decision, ...outputs[selected]].join(' → ')}
    >
      <Arrowhead id={marker} />
      <Edge d="M306 143H456" active end={marker} />
      <Box x={18} y={111} width={286} label={input} active />
      <Box x={460} y={111} width={270} label={decision} active />
      {outputs.map(([label, result], i) => (
        <g key={label} data-selected={i === selected}>
          <Edge
            d={`M730 143 H780 L885 ${y(i) + 32} H1135`}
            active={i === selected}
            end={marker}
          />
          <text className="edge-label" x="1005" y={y(i) + 20}>
            {label}
          </text>
          <Box
            x={1140}
            y={y(i)}
            width={340}
            label={result}
            active={i === selected}
          />
        </g>
      ))}
    </svg>
  )
}

function Authorization({ role }: { role: number }) {
  const marker = useId()
  const names = ['未ログイン', '学生', '講師']
  return (
    <svg
      className="tech-branch"
      viewBox="0 0 1500 300"
      role="img"
      aria-label={
        names[role] +
        'の更新要求。' +
        ['401、本人を特定できない', '403、講師権限なし', '200、回答状態を更新'][
          role
        ]
      }
    >
      <Arrowhead id={marker} />
      <Edge d="M260 78H384" active end={marker} />
      <Edge d="M635 78H774" active={role > 0} end={marker} />
      <Edge d="M1025 78H1160" active={role === 2} end={marker} />
      <Edge d="M510 110V212" active={role === 0} end={marker} />
      <Edge d="M900 110V212" active={role === 1} end={marker} />
      <text className="edge-label" x="704" y="63">
        有効
      </text>
      <text className="edge-label" x="1095" y="63">
        講師
      </text>
      <text className="edge-label" x="578" y="170">
        無効
      </text>
      <text className="edge-label" x="968" y="170">
        学生
      </text>
      <Box x={10} y={45} label={names[role] + ' の PATCH'} active />
      <Box x={388} y={45} label="セッション照合" active />
      <Box x={778} y={45} label="role の判定" active={role > 0} />
      <Box
        x={1165}
        y={45}
        width={320}
        label="UPDATE → 200"
        active={role === 2}
      />
      <Box x={388} y={218} label="401　更新なし" active={role === 0} />
      <Box x={778} y={218} label="403　更新なし" active={role === 1} />
    </svg>
  )
}

function DataGrid({ title, columns, rows, focus }: Grid) {
  const marked = (row: number, col: number) =>
    focus &&
    (focus.row === undefined || focus.row === row) &&
    (focus.col === undefined || focus.col === col)
  return (
    <table className="data-grid">
      <caption>{title}</caption>
      <thead>
        <tr>
          {columns.map((col, i) => (
            <th key={col} scope="col" data-mark={focus?.col === i}>
              {col}
            </th>
          ))}
        </tr>
      </thead>
      <tbody>
        {rows.map((row, i) => (
          <tr key={row[0]}>
            {row.map((cell, j) => (
              <td key={columns[j]} data-mark={marked(i, j)}>
                <span key={cell}>{cell}</span>
              </td>
            ))}
          </tr>
        ))}
      </tbody>
    </table>
  )
}

export function Mechanism({ visual }: { visual: Visual }) {
  switch (visual.kind) {
    case 'question':
      return (
        <div className="opening">
          <section className="opening-question" aria-label="質問の記録">
            <header><span>質問一覧</span><span>質問 17</span></header>
            <h2>「SQLとは？」</h2>
            <div className="question-byline">
              <span>投稿者　学生</span>
              <strong key={String(visual.answered)} data-answered={visual.answered}>
                {visual.answered ? '✓ 回答済み' : '未回答'}
              </strong>
            </div>
          </section>
          <dl className="opening-plan">
            <dt>前半　原理編</dt>
            <dd>通信・保存・権限の仕組みを学ぶ</dd>
            <dt>後半　構築編</dt>
            <dd>質問箱のAPIを実装し、動作を確かめる</dd>
          </dl>
        </div>
      )
    case 'sequence':
      return <Sequence {...visual} />
    case 'choices':
      return <Decision {...visual} />
    case 'auth':
      return <Authorization role={visual.role} />
    case 'blueprint':
      return (
        <div className="blueprint">
          {visual.decisions.map(([question, decision], index) => (
            <section key={question} data-current={index === visual.active}>
              <h2>{['API契約', 'データ設計', 'アクセス制御'][index]}</h2>
              <p>{question}</p>
              <strong>{decision}</strong>
            </section>
          ))}
        </div>
      )
    case 'url':
      return (
        <div className="url-parts">
          <code>http://</code>
          {[
            ['127.0.0.1', 'ホスト', '接続するPC'],
            [':3000', 'ポート', '待受プロセス'],
            ['/api/questions', 'パス', 'APIのルート'],
          ].map(([value, title, detail], i) => (
            <div key={title} data-selected={i === visual.part}>
              <code>{value}</code>
              <b>{title}</b>
              <span>{detail}</span>
            </div>
          ))}
        </div>
      )
    case 'sheets':
      return (
        <div className="data-sheets">
          {visual.grids.map((g, i) => (
            <div key={g.title} className="sheet-wrap">
              {i > 0 && visual.relation && (
                <div className="relation">
                  <span>{visual.relation}</span>
                  <b aria-hidden="true">⟶</b>
                </div>
              )}
              <DataGrid {...g} />
            </div>
          ))}
        </div>
      )
  }
}
