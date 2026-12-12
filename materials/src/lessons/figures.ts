// Diagrams describe the state at one navigation step. Going back restores it directly.
export type Message = [from: number, to: number, label: string]
export type Grid = {
  title: string
  columns: string[]
  rows: string[][]
  focus?: { row?: number; col?: number }
}
type Sequence = {
  kind: 'sequence'
  actors: string[]
  messages: Message[]
  visible: number
}
type Sheets = { kind: 'sheets'; grids: Grid[]; relation?: string }
type Choices = {
  kind: 'choices'
  input: string
  decision: string
  outputs: [condition: string, result: string][]
  selected: number
}
export type Visual =
  | Sequence
  | Sheets
  | Choices
  | { kind: 'question'; answered: boolean }
  | { kind: 'auth'; role: number }
  | { kind: 'url'; part: number }
  | { kind: 'blueprint'; active: number; decisions: [string, string][] }

export type Diagram = { visual: Visual; code?: string }

export function sequence(actors: string[], messages: Message[]) {
  return (visible: number): Sequence => ({
    kind: 'sequence',
    actors,
    messages,
    visible,
  })
}
export function grid(
  title: string,
  columns: string[],
  rows: string[][],
  focus?: Grid['focus'],
): Grid {
  return { title, columns, rows, focus }
}
export function sheets(grids: Grid[], relation?: string): Sheets {
  return { kind: 'sheets', grids, relation }
}
export function choices(
  input: string,
  decision: string,
  outputs: Choices['outputs'],
  selected: number,
): Choices {
  return { kind: 'choices', input, decision, outputs, selected }
}
export function diagram(visual: Visual, code?: string): Diagram {
  return { visual, code }
}

export function blueprint(
  active: number,
  decisions: [string, string][],
): Diagram {
  return diagram({ kind: 'blueprint', active, decisions })
}
