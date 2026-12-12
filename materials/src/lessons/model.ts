import type { Diagram } from './figures'

export type Evidence =
  | Diagram
  | Listing
  | { attendance: 'workshop' | 'studio' }
  | string
  | string[]
  | { columns: string[]; rows: string[][] }
export type Step = [title: string, detail: string, evidence: Evidence]

export function page(
  id: string,
  title: string,
  lead: string,
  label: string,
  ...steps: Step[]
) {
  return { id, title, lead, label, steps }
}
export type Page = ReturnType<typeof page>
export function table(columns: string[], ...rows: string[][]) {
  return { columns, rows }
}

export type Listing = { file: string; code: string; observation: string }
export function listing(
  file: string,
  code: string,
  observation: string,
): Listing {
  return { file, code, observation }
}
