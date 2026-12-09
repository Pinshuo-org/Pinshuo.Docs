// Aligned differences between the speech results, for the choice card of the homepage demo. A reduced port of the product's
// diff.rs (frontends/ui/src/diff.rs): same unit of comparison, same longest-common-subsequence matching, same "not the same
// sentence" cut-off, and the differing parts of every row sit in the same column. The product also folds long unchanged runs
// into "…"; the demo's sentences are short, so that part is left out.

/** Share of the shorter text two rows must have in common before differences are marked at all (MIN_SHARE in diff.rs). */
const MIN_SHARE = 0.4

interface Unit {
  key: string
  /** The key's own characters plus any punctuation that follows it, so a row's cells joined back give its text. */
  text: string
}

/** Runs of ASCII letters and digits are one key (lower case); every other letter or digit is a key; punctuation and spaces are not keys. */
export function units(text: string): Unit[] {
  const chars = Array.from(text)
  const starts: number[] = []
  const keys: string[] = []
  let i = 0
  while (i < chars.length) {
    const c = chars[i]
    if (/[A-Za-z0-9]/.test(c)) {
      const s = i
      while (i < chars.length && /[A-Za-z0-9]/.test(chars[i])) i++
      keys.push(chars.slice(s, i).join("").toLowerCase())
      starts.push(s)
    } else {
      if (/[\p{L}\p{N}]/u.test(c)) {
        keys.push(c.toLowerCase())
        starts.push(i)
      }
      i++
    }
  }
  return keys.map((key, n) => ({ key, text: chars.slice(n === 0 ? 0 : starts[n], n + 1 < starts.length ? starts[n + 1] : chars.length).join("") }))
}

/** Pairs (index in a, index in b) of a longest common subsequence of the keys. */
function lcs(a: Unit[], b: Unit[]): [number, number][] {
  const table: number[][] = Array.from({ length: a.length + 1 }, () => new Array(b.length + 1).fill(0))
  for (let i = a.length - 1; i >= 0; i--) {
    for (let j = b.length - 1; j >= 0; j--) {
      table[i][j] = a[i].key === b[j].key ? table[i + 1][j + 1] + 1 : Math.max(table[i + 1][j], table[i][j + 1])
    }
  }
  const pairs: [number, number][] = []
  let i = 0
  let j = 0
  while (i < a.length && j < b.length) {
    if (a[i].key === b[j].key) pairs.push([i++, j++])
    else if (table[i + 1][j] >= table[i][j + 1]) i++
    else j++
  }
  return pairs
}

export interface Column {
  diff: boolean
  /** One cell per row (empty when that row has nothing in this column). */
  cells: string[]
}

export interface Aligned {
  /** False when the rows are too different to mark (the card then shows plain text and says so). */
  aligned: boolean
  differences: number
  columns: Column[]
}

export function align(texts: string[]): Aligned {
  const rows = texts.map(units)
  if (rows.length < 2) return { aligned: true, differences: 0, columns: [{ diff: false, cells: texts.slice() }] }

  // The anchor is the row most like the others.
  const share = (a: number, b: number) => lcs(rows[a], rows[b]).length
  let anchor = 0
  let best = -1
  rows.forEach((_, r) => {
    const total = rows.reduce((sum, _o, o) => sum + (o === r ? 0 : share(r, o)), 0)
    if (total > best) {
      best = total
      anchor = r
    }
  })
  const base = rows[anchor]
  const matches = rows.map((row, r) => (r === anchor ? base.map((_, i): [number, number] => [i, i]) : lcs(base, row)))
  const tooFar = rows.some((row, r) => r !== anchor && matches[r].length < Math.ceil(Math.min(row.length, base.length) * MIN_SHARE))
  if (tooFar) return { aligned: false, differences: 0, columns: [{ diff: false, cells: texts.slice() }] }

  // For every row: which of its units answers each anchor unit, and which units sit in each gap between anchor units.
  const m = base.length
  const onUnit = rows.map(() => new Array<string>(m).fill(""))
  const matched = rows.map(() => new Array<boolean>(m).fill(false))
  const inGap = rows.map(() => new Array<string>(m + 1).fill(""))
  rows.forEach((row, r) => {
    const mine = new Map(matches[r].map(([ai, ri]) => [ri, ai]))
    let gap = 0
    row.forEach((unit, ri) => {
      const ai = mine.get(ri)
      if (ai === undefined) inGap[r][gap] += unit.text
      else {
        onUnit[r][ai] = unit.text
        matched[r][ai] = true
        gap = ai + 1
      }
    })
  })

  const columns: Column[] = []
  const push = (diff: boolean, cells: string[]) => {
    const last = columns[columns.length - 1]
    if (last && last.diff === diff) last.cells = last.cells.map((cell, r) => cell + cells[r])
    else columns.push({ diff, cells })
  }
  for (let g = 0; g <= m; g++) {
    const gapCells = rows.map((_, r) => inGap[r][g])
    if (gapCells.some((cell) => cell !== "")) push(true, gapCells)
    if (g < m) {
      const diff = rows.some((_, r) => !matched[r][g])
      push(diff, rows.map((_, r) => onUnit[r][g]))
    }
  }
  return { aligned: true, differences: columns.filter((c) => c.diff).length, columns }
}
