// The experiment's own arithmetic, shared by the method walkthrough (MethodLab.astro): it runs once at build time to draw the
// static page and again in the browser when the reader shuffles the engines or resamples the differences.
// The vote is the same rule as experiments/fusion-eval/scripts/fuse_vote.py; tests/fusion-method.test.ts checks that they agree.

/** A candidate is identified by its text and the number of letters it consumes. */
export type Key = [text: string, consumed: number]

export interface EngineRun {
  id: string
  /** The engine's candidate list in its own order; missing when the engine took no part on this input. */
  list?: Key[]
}

export interface Fused {
  text: string
  consumed: number
  votes: number
  /** Sum over engines of 1 / (position in that engine's list); the first tie-break. */
  inv: number
}

/** Fusion keeps the first three pages of five. */
export const KEEP = 15
/** Points for an answer in position 1, 2 or 3. */
export const POINTS = [5, 3, 2] as const

const codepoints = (s: string) => Array.from(s)
function compareText(a: string, b: string): number {
  const x = codepoints(a)
  const y = codepoints(b)
  for (let i = 0; i < Math.min(x.length, y.length); i++) {
    const d = x[i].codePointAt(0)! - y[i].codePointAt(0)!
    if (d) return d
  }
  return x.length - y.length
}
const sameInv = (a: number, b: number) => Math.abs(a - b) < 1e-9

/**
 * Simple plurality vote. Each engine gives one vote to its own first candidate; the most votes comes first; a tie goes to the
 * larger sum of 1/position; a further tie goes to text order. The order of the engines never matters.
 */
export function fuse(runs: EngineRun[]): Fused[] {
  const table = new Map<string, Fused>()
  for (const run of runs) {
    if (!run.list || run.list.length === 0) continue
    const seen = new Set<string>()
    let position = 0
    for (const [text, consumed] of run.list) {
      const k = `${consumed}:${text}`
      if (seen.has(k)) continue
      seen.add(k)
      position += 1
      let entry = table.get(k)
      if (!entry) {
        entry = { text, consumed, votes: 0, inv: 0 }
        table.set(k, entry)
      }
      if (position === 1) entry.votes += 1
      entry.inv += 1 / position
    }
  }
  return [...table.values()].sort(
    (a, b) => b.votes - a.votes || (sameInv(a.inv, b.inv) ? 0 : b.inv - a.inv) || compareText(a.text, b.text) || a.consumed - b.consumed,
  )
}

/** 1-based position of the reference answer (same text, all letters consumed) within the first KEEP entries; 0 when absent. */
export function rankOf(list: { text: string; consumed: number }[], answer: string, letters: number): number {
  const i = list.findIndex((c) => c.text === answer && c.consumed === letters)
  return i >= 0 && i < KEEP ? i + 1 : 0
}
/** Same, for an engine's own list of keys. */
export function rankInEngine(list: Key[] | undefined, answer: string, letters: number): number {
  if (!list) return 0
  const seen = new Set<string>()
  const unique = list.filter(([t, c]) => (seen.has(`${c}:${t}`) ? false : (seen.add(`${c}:${t}`), true)))
  return rankOf(unique.map(([text, consumed]) => ({ text, consumed })), answer, letters)
}
export const pointsFor = (rank: number) => (rank >= 1 && rank <= 3 ? POINTS[rank - 1] : 0)

/** mulberry32: a small seeded generator, so the demo resamples are repeatable. */
export function mulberry32(seed: number): () => number {
  let a = seed >>> 0
  return () => {
    a = (a + 0x6d2b79f5) >>> 0
    let t = a
    t = Math.imul(t ^ (t >>> 15), t | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296
  }
}

/** Expands [value, count] pairs into one entry per input. */
export function expand(counts: [number, number][]): Int8Array {
  const total = counts.reduce((s, [, n]) => s + n, 0)
  const out = new Int8Array(total)
  let at = 0
  for (const [v, n] of counts) {
    out.fill(v, at, at + n)
    at += n
  }
  return out
}

/** One paired-bootstrap resample: draw as many inputs as there are, with replacement, and return the mean difference. */
export function resampleMean(values: Int8Array, rand: () => number): number {
  const n = values.length
  let sum = 0
  for (let i = 0; i < n; i++) sum += values[(rand() * n) | 0]
  return sum / n
}

/** The same resample with the generator state kept in an object and inlined in the loop: about three times faster in the browser. */
export function resampleMeanFast(values: Int8Array, state: { a: number }): number {
  const n = values.length
  let a = state.a
  let sum = 0
  for (let i = 0; i < n; i++) {
    a = (a + 0x6d2b79f5) | 0
    let t = Math.imul(a ^ (a >>> 15), a | 1)
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61)
    sum += values[((((t ^ (t >>> 14)) >>> 0) / 4294967296) * n) | 0]
  }
  state.a = a
  return sum / n
}

export const mean = (counts: [number, number][]) => {
  const n = counts.reduce((s, [, c]) => s + c, 0)
  return counts.reduce((s, [v, c]) => s + v * c, 0) / n
}

/** Percentile of an ascending-sorted array, linear interpolation. */
export function percentile(sorted: number[], p: number): number {
  if (sorted.length === 0) return NaN
  const at = (sorted.length - 1) * p
  const lo = Math.floor(at)
  const hi = Math.ceil(at)
  return sorted[lo] + (sorted[hi] - sorted[lo]) * (at - lo)
}
