// Numbers for the fusion experiment report (src/content/docs/research/fusion-voting.mdx and its en-US mirror).
//
// Every value is copied from experiments/fusion-eval/results/ (REPORT.md, tier_W.md, top3_weighted.md, subset_study_W.md),
// computed on 2026-12-14 from 35000 inputs (7 scenes x 5000) and 10 engines. Nothing here is estimated or invented.
// Values marked "computed" are derived from other values in this file by the formula in the comment next to them.
// When the experiment is re-run, update this file from the new result files and re-read the page text for numbers.

export type Locale = "zh-CN" | "en-US"
export type Role = "fusion" | "best" | "other"

export interface Engine {
  id: string
  zh: string
  en: string
  /** Top 1: share of inputs whose first candidate is the exact answer (%). */
  top1: number
  /** Top 3 weighted score (%): rank 1 earns 5 points, rank 2 earns 3, rank 3 earns 2, divided by 5. */
  weighted: number
  /** Share of inputs where the answer sits in position 2 / position 3 (%). */
  r2: number
  r3: number
}

// Layer W (10 engines), whole sample. Source: top3_weighted.md section 1.
export const ENGINES: Engine[] = [
  { id: "wanxiang", zh: "万象", en: "Wanxiang", top1: 54.1, weighted: 56.0, r2: 2.7, r3: 0.7 },
  { id: "qqpinyin", zh: "QQ拼音", en: "QQ Pinyin", top1: 53.7, weighted: 55.5, r2: 2.2, r3: 1.3 },
  { id: "libime", zh: "libime", en: "libime", top1: 52.4, weighted: 53.8, r2: 1.9, r3: 0.6 },
  { id: "rime-frost", zh: "白霜", en: "rime-frost", top1: 50.7, weighted: 52.3, r2: 2.2, r3: 0.8 },
  { id: "sogou", zh: "搜狗", en: "Sogou", top1: 47.2, weighted: 48.8, r2: 2.1, r3: 0.8 },
  { id: "doubao", zh: "豆包", en: "Doubao", top1: 43.8, weighted: 48.5, r2: 6.4, r3: 2.3 },
  { id: "rime-ice", zh: "雾凇", en: "rime-ice", top1: 43.9, weighted: 45.4, r2: 1.9, r3: 0.8 },
  { id: "baidu", zh: "百度", en: "Baidu", top1: 43.3, weighted: 45.0, r2: 2.2, r3: 0.8 },
  { id: "qingjian", zh: "青简", en: "Qingjian", top1: 37.2, weighted: 39.9, r2: 3.6, r3: 1.5 },
  { id: "xunfei", zh: "讯飞", en: "Xunfei", top1: 35.7, weighted: 37.5, r2: 2.3, r3: 0.9 },
]
export const BEST_ENGINE_ID = "wanxiang"

// Simple majority voting over all 10 engines. Source: top3_weighted.md sections 2 and 3, tier_W.md.
export const FUSION = {
  top1: 53.5,
  r2: 9.1,
  r3: 3.5,
  r4to15: 6.7,
  none: 27.1,
  weighted: 60.4,
  top3Hit: 66.2,
  top5: 70.0,
  top15: 72.9,
  // Share of inputs where at least one engine's first candidate is right (tier_W.md): the ceiling for any voting rule.
  oracleTop1: 70.4,
}

// Rank distributions (% of all inputs) for the two reference rows of figure 3. Source: top3_weighted.md section 3.
export const DIST = {
  wanxiang: { r1: 54.1, r2: 2.7, r3: 0.7, r4to15: 0.9, none: 41.6 },
  doubao: { r1: 43.8, r2: 6.4, r3: 2.3, r4to15: 1.1, none: 46.4 },
}

export const MEAN_SINGLE = { top1: 46.2, weighted: 48.3, top5: 50.6 }

// Fusion minus the strongest single engine of the same layer, percentage points with 95% paired-bootstrap CI.
// Source: REPORT.md section 1 and top3_weighted.md sections 2 and 4.
export interface Diff {
  key: string
  layer: "F" | "C" | "W"
  engines: number
  /** Strongest single engine in that layer, by this metric. */
  best: string
  fusion: number
  bestValue: number
  diff: number
  lo: number
  hi: number
}
export const FOREST: { group: "top1" | "w532" | "w321" | "hit3" | "top5"; rows: Diff[] }[] = [
  {
    group: "top1",
    rows: [
      { key: "top1-F", layer: "F", engines: 5, best: "libime", fusion: 51.9, bestValue: 52.4, diff: -0.5, lo: -0.9, hi: -0.2 },
      { key: "top1-C", layer: "C", engines: 9, best: "qqpinyin", fusion: 52.1, bestValue: 53.7, diff: -1.5, lo: -1.9, hi: -1.2 },
      { key: "top1-W", layer: "W", engines: 10, best: "wanxiang", fusion: 53.5, bestValue: 54.1, diff: -0.6, lo: -1.0, hi: -0.2 },
    ],
  },
  {
    group: "w532",
    rows: [
      { key: "w-F", layer: "F", engines: 5, best: "libime", fusion: 57.7, bestValue: 53.8, diff: 3.9, lo: 3.6, hi: 4.2 },
      { key: "w-C", layer: "C", engines: 9, best: "qqpinyin", fusion: 58.9, bestValue: 55.5, diff: 3.4, lo: 3.1, hi: 3.8 },
      { key: "w-W", layer: "W", engines: 10, best: "wanxiang", fusion: 60.4, bestValue: 56.0, diff: 4.4, lo: 4.1, hi: 4.7 },
    ],
  },
  {
    group: "w321",
    rows: [{ key: "w321-W", layer: "W", engines: 10, best: "wanxiang", fusion: 60.8, bestValue: 56.1, diff: 4.7, lo: 4.4, hi: 5.0 }],
  },
  {
    group: "hit3",
    rows: [{ key: "hit3-W", layer: "W", engines: 10, best: "wanxiang", fusion: 66.2, bestValue: 57.5, diff: 8.7, lo: 8.4, hi: 9.1 }],
  },
  {
    group: "top5",
    rows: [
      { key: "top5-F", layer: "F", engines: 5, best: "libime", fusion: 64.7, bestValue: 55.4, diff: 9.3, lo: 9.0, hi: 9.6 },
      { key: "top5-C", layer: "C", engines: 9, best: "qqpinyin", fusion: 68.5, bestValue: 57.7, diff: 10.7, lo: 10.4, hi: 11.1 },
      { key: "top5-W", layer: "W", engines: 10, best: "wanxiang", fusion: 70.0, bestValue: 58.0, diff: 12.0, lo: 11.6, hi: 12.3 },
    ],
  },
]

// Fusion minus each single engine, layer W, percentage points. Source: top3_weighted.md section 2 (weighted) and tier_W.md (Top 1).
export const VS_EACH: { id: string; top1: number; weighted: number; wLo: number; wHi: number }[] = [
  { id: "wanxiang", top1: -0.6, weighted: 4.4, wLo: 4.1, wHi: 4.7 },
  { id: "qqpinyin", top1: -0.1, weighted: 4.9, wLo: 4.6, wHi: 5.3 },
  { id: "libime", top1: 1.1, weighted: 6.6, wLo: 6.3, wHi: 6.9 },
  { id: "rime-frost", top1: 2.8, weighted: 8.1, wLo: 7.8, wHi: 8.4 },
  { id: "sogou", top1: 6.3, weighted: 11.6, wLo: 11.3, wHi: 12.0 },
  { id: "doubao", top1: 9.8, weighted: 11.9, wLo: 11.6, wHi: 12.2 },
  { id: "rime-ice", top1: 9.6, weighted: 15.1, wLo: 14.7, wHi: 15.4 },
  { id: "baidu", top1: 10.2, weighted: 15.4, wLo: 15.1, wHi: 15.8 },
  { id: "qingjian", top1: 16.4, weighted: 20.5, wLo: 20.1, wHi: 20.9 },
  { id: "xunfei", top1: 17.8, weighted: 22.9, wLo: 22.5, wHi: 23.4 },
]

// Layer W: how many of the 10 engines have the right first candidate (n) -> inputs, and how often the fused first candidate is right.
// Source: tier_W.md "consistency" table. n = 6 .. 10 all have rate 100.0.
export const AGREE: { n: number; inputs: number; fusionRate: number }[] = [
  { n: 0, inputs: 10369, fusionRate: 0.0 },
  { n: 1, inputs: 3010, fusionRate: 0.2 },
  { n: 2, inputs: 1604, fusionRate: 10.7 },
  { n: 3, inputs: 1447, fusionRate: 37.0 },
  { n: 4, inputs: 1375, fusionRate: 66.4 },
  { n: 5, inputs: 1370, fusionRate: 93.5 },
  { n: 6, inputs: 1559, fusionRate: 100.0 },
  { n: 7, inputs: 1761, fusionRate: 100.0 },
  { n: 8, inputs: 2292, fusionRate: 100.0 },
  { n: 9, inputs: 3366, fusionRate: 100.0 },
  { n: 10, inputs: 6847, fusionRate: 100.0 },
]
export const SAMPLE = 35000
export const ENGINE_COUNT = 10

// computed: picking one of the 10 engines at random is right with probability n / 10 when n engines are right.
// Gain of fusion over that random pick, summed per consensus level, as percentage points of all inputs.
export interface Zone {
  label: string
  inputs: number
  fusionRate: number
  randomRate: number
  gain: number
}
export function agreementZones(): Zone[] {
  const groups: { label: string; ns: number[] }[] = [
    { label: "1", ns: [1] },
    { label: "2", ns: [2] },
    { label: "3", ns: [3] },
    { label: "4", ns: [4] },
    { label: "5", ns: [5] },
    { label: "6+", ns: [6, 7, 8, 9, 10] },
  ]
  return groups.map((g) => {
    const rows = AGREE.filter((r) => g.ns.includes(r.n))
    const inputs = rows.reduce((s, r) => s + r.inputs, 0)
    const fusionHits = rows.reduce((s, r) => s + (r.inputs * r.fusionRate) / 100, 0)
    const randomHits = rows.reduce((s, r) => s + (r.inputs * r.n) / ENGINE_COUNT, 0)
    return {
      label: g.label,
      inputs,
      fusionRate: (fusionHits / inputs) * 100,
      randomRate: (randomHits / inputs) * 100,
      gain: ((fusionHits - randomHits) / SAMPLE) * 100,
    }
  })
}

// Layer W, every k-engine subset of the 10 engines (1023 subsets). Source: subset_study_W.md section 1.
// mean / min / max: Top 1 over all subsets of that size, whole sample; top5Mean: mean Top 5 (first page).
export const K_ALL: { k: number; mean: number; min: number; max: number; top5Mean: number }[] = [
  { k: 1, mean: 46.2, min: 35.7, max: 54.1, top5Mean: 50.6 },
  { k: 2, mean: 46.3, min: 35.8, max: 54.2, top5Mean: 59.0 },
  { k: 3, mean: 49.6, min: 42.2, max: 56.1, top5Mean: 62.6 },
  { k: 4, mean: 51.1, min: 45.1, max: 56.4, top5Mean: 64.9 },
  { k: 5, mean: 52.0, min: 46.9, max: 56.0, top5Mean: 66.7 },
  { k: 6, mean: 52.5, min: 48.2, max: 55.7, top5Mean: 67.9 },
  { k: 7, mean: 52.8, min: 49.6, max: 55.1, top5Mean: 68.7 },
  { k: 8, mean: 53.1, min: 50.9, max: 54.7, top5Mean: 69.2 },
  { k: 9, mean: 53.3, min: 52.1, max: 54.1, top5Mean: 69.7 },
  { k: 10, mean: 53.5, min: 53.5, max: 53.5, top5Mean: 70.0 },
]

// Hold-out check: the best subset of each size is chosen on the even-numbered half (17500 inputs) and scored on the odd half.
// Source: subset_study_W.md section 2. best single engine on the hold-out half: wanxiang, Top 1 53.8, Top 5 57.9.
export const HOLDOUT = {
  bestTop1: 53.8,
  bestTop5: 57.9,
  rows: [
    { k: 2, set: "wanxiang, qqpinyin", top1: 53.8, top5: 66.5, diff: -0.0, lo: -0.5, hi: 0.4 },
    { k: 3, set: "wanxiang, libime, qqpinyin", top1: 55.8, top5: 68.7, diff: 2.0, lo: 1.6, hi: 2.5 },
    { k: 4, set: "wanxiang, rime-frost, libime, qqpinyin", top1: 56.1, top5: 70.1, diff: 2.3, lo: 1.8, hi: 2.8 },
    { k: 5, set: "wanxiang, rime-frost, rime-ice, libime, qqpinyin", top1: 55.7, top5: 70.5, diff: 1.9, lo: 1.4, hi: 2.4 },
    { k: 6, set: "+ baidu", top1: 55.4, top5: 70.7, diff: 1.6, lo: 1.1, hi: 2.1 },
    { k: 7, set: "+ qingjian", top1: 54.9, top5: 70.6, diff: 1.1, lo: 0.6, hi: 1.6 },
    { k: 8, set: "+ sogou", top1: 54.4, top5: 70.5, diff: 0.6, lo: 0.1, hi: 1.1 },
    { k: 9, set: "+ xunfei", top1: 53.9, top5: 70.0, diff: 0.1, lo: -0.4, hi: 0.6 },
    { k: 10, set: "all 10", top1: 53.2, top5: 69.8, diff: -0.6, lo: -1.1, hi: -0.1 },
  ],
}

// Per scene, layer W, 5000 inputs each. Source: tier_W.md (Top 1 per scene) and top3_weighted.md section 5 (weighted).
export interface Scene {
  id: string
  zh: string
  en: string
  /** Top 1 of the fusion, of the strongest single engine in that scene, and who that engine is. */
  fusionTop1: number
  bestTop1: number
  bestTop1Id: string
  /** Weighted score: fusion, strongest single engine in that scene and its CI-bounded difference. */
  fusionW: number
  bestW: number
  bestWId: string
  wDiff: number
  wLo: number
  wHi: number
}
export const SCENES: Scene[] = [
  { id: "qa", zh: "问答", en: "Q&A", fusionTop1: 65.2, bestTop1: 65.4, bestTop1Id: "wanxiang", fusionW: 71.9, bestW: 65.4, bestWId: "wanxiang", wDiff: 6.6, wLo: 5.6, wHi: 7.5 },
  { id: "news", zh: "新闻", en: "News", fusionTop1: 61.8, bestTop1: 63.5, bestTop1Id: "wanxiang", fusionW: 69.8, bestW: 63.6, bestWId: "wanxiang", wDiff: 6.3, wLo: 5.3, wHi: 7.2 },
  { id: "chat", zh: "对话", en: "Chat", fusionTop1: 84.7, bestTop1: 85.3, bestTop1Id: "wanxiang", fusionW: 90.0, bestW: 85.3, bestWId: "wanxiang", wDiff: 4.7, wLo: 3.9, wHi: 5.5 },
  { id: "name", zh: "人名地名", en: "Names", fusionTop1: 37.4, bestTop1: 40.0, bestTop1Id: "rime-frost", fusionW: 46.7, bestW: 42.9, bestWId: "wanxiang", wDiff: 3.8, wLo: 2.9, wHi: 4.7 },
  { id: "wiki", zh: "百科", en: "Encyclopedia", fusionTop1: 45.4, bestTop1: 49.3, bestTop1Id: "libime", fusionW: 52.7, bestW: 49.3, bestWId: "libime", wDiff: 3.4, wLo: 2.6, wHi: 4.3 },
  { id: "word", zh: "词语", en: "Words", fusionTop1: 78.3, bestTop1: 79.5, bestTop1Id: "libime", fusionW: 87.0, bestW: 87.1, bestWId: "libime", wDiff: -0.1, wLo: -0.6, wHi: 0.4 },
  { id: "poetry", zh: "诗词", en: "Poetry", fusionTop1: 1.9, bestTop1: 20.6, bestTop1Id: "qqpinyin", fusionW: 4.8, bestW: 20.7, bestWId: "qqpinyin", wDiff: -15.8, wLo: -16.9, wHi: -14.9 },
]

// ---- Dropping engines, minimal subsets and cost (figures 8 and 9) ----

export interface Est {
  diff: number
  lo: number
  hi: number
}

// Fusion of all 10 engines with one engine removed, minus the full 10-engine fusion, whole sample, percentage points with 95% CI.
// Source: minimal_subset.md section 1, run with --metric2 top5 (top5) and --metric2 w532 (w). Sorted by Top 1 difference.
export const DROP_ONE: { id: string; top1: Est; w: Est; top5: Est }[] = [
  { id: "doubao", top1: { diff: 0.6, lo: 0.5, hi: 0.7 }, w: { diff: 0.5, lo: 0.4, hi: 0.5 }, top5: { diff: 0.3, lo: 0.2, hi: 0.3 } },
  { id: "xunfei", top1: { diff: 0.4, lo: 0.3, hi: 0.6 }, w: { diff: 0.5, lo: 0.4, hi: 0.5 }, top5: { diff: 0.5, lo: 0.4, hi: 0.5 } },
  { id: "sogou", top1: { diff: 0.4, lo: 0.3, hi: 0.6 }, w: { diff: 0.2, lo: 0.2, hi: 0.3 }, top5: { diff: 0.1, lo: 0.0, hi: 0.2 } },
  { id: "qingjian", top1: { diff: 0.2, lo: 0.1, hi: 0.4 }, w: { diff: 0.2, lo: 0.1, hi: 0.3 }, top5: { diff: 0.2, lo: 0.1, hi: 0.3 } },
  { id: "baidu", top1: { diff: 0.2, lo: 0.1, hi: 0.3 }, w: { diff: 0.2, lo: 0.1, hi: 0.3 }, top5: { diff: 0.2, lo: 0.1, hi: 0.3 } },
  { id: "rime-ice", top1: { diff: -0.4, lo: -0.6, hi: -0.3 }, w: { diff: -0.2, lo: -0.3, hi: -0.1 }, top5: { diff: 0.2, lo: 0.1, hi: 0.2 } },
  { id: "rime-frost", top1: { diff: -0.6, lo: -0.7, hi: -0.4 }, w: { diff: -0.5, lo: -0.6, hi: -0.4 }, top5: { diff: -0.3, lo: -0.4, hi: -0.2 } },
  { id: "qqpinyin", top1: { diff: -0.7, lo: -0.8, hi: -0.5 }, w: { diff: -1.0, lo: -1.1, hi: -0.9 }, top5: { diff: -2.4, lo: -2.5, hi: -2.2 } },
  { id: "libime", top1: { diff: -1.0, lo: -1.2, hi: -0.9 }, w: { diff: -0.9, lo: -1.0, hi: -0.8 }, top5: { diff: -0.6, lo: -0.7, hi: -0.5 } },
  { id: "wanxiang", top1: { diff: -1.4, lo: -1.6, hi: -1.2 }, w: { diff: -1.5, lo: -1.6, hi: -1.4 }, top5: { diff: -1.5, lo: -1.7, hi: -1.4 } },
]

// Per-key latency of each engine (ms) and whether it runs behind an external bridge. Source: results/latency.md (2026-12-14,
// 1620 keys per engine, machine load average 4 to 6); data/engine_cost_20261214.json. The live gateway asks all engines at once
// and drops a secondary engine that has not answered within LIMIT_MS (pinyin_lane_wait_ms), so a combination waits for its slowest engine.
export const LIMIT_MS = 150
export const COST: Record<string, { p50: number; p99: number; bridge: boolean }> = {
  libime: { p50: 0.7, p99: 2.9, bridge: false },
  qingjian: { p50: 1.4, p99: 6.1, bridge: false },
  "rime-ice": { p50: 2.0, p99: 9.4, bridge: false },
  "rime-frost": { p50: 2.3, p99: 11.4, bridge: false },
  doubao: { p50: 6.8, p99: 11.9, bridge: true },
  baidu: { p50: 14.6, p99: 20.3, bridge: true },
  qqpinyin: { p50: 17.9, p99: 26.0, bridge: true },
  xunfei: { p50: 24.7, p99: 27.8, bridge: true },
  sogou: { p50: 37.0, p99: 65.5, bridge: true },
  wanxiang: { p50: 65.4, p99: 169.3, bridge: false },
}

// Candidate combinations, whole sample (35000 inputs), minus the full 10-engine fusion (Top 1 53.5, Top 3 weighted 60.4, Top 5 70.0).
// Differences are percentage points with 95% CI (paired bootstrap for Top 1 and Top 5; normal approximation for the weighted score).
// Source: results/cost_subset.md, and the same subsets re-scored from the fused output of scripts/fuse_vote.py.
export interface Choice {
  id: string
  engines: string[]
  role: "fusion" | "best" | "other"
  /** Slowest engine's per-key p99 (ms) and number of engines behind an external bridge. */
  p99: number
  bridges: number
  top1: Est & { v: number }
  w: Est & { v: number }
  top5: Est & { v: number }
}
export const CHOICES: Choice[] = [
  {
    id: "w4", engines: ["wanxiang", "rime-frost", "libime", "qqpinyin"], role: "fusion", p99: 169.3, bridges: 1,
    top1: { v: 56.4, diff: 2.8, lo: 2.6, hi: 3.1 }, w: { v: 63.1, diff: 2.7, lo: 2.5, hi: 2.9 }, top5: { v: 70.4, diff: 0.4, lo: 0.2, hi: 0.6 },
  },
  {
    id: "pick3", engines: ["rime-frost", "libime", "qqpinyin"], role: "fusion", p99: 26.0, bridges: 1,
    top1: { v: 54.9, diff: 1.4, lo: 1.1, hi: 1.7 }, w: { v: 61.4, diff: 1.0, lo: 0.8, hi: 1.2 }, top5: { v: 67.4, diff: -2.6, lo: -2.9, hi: -2.4 },
  },
  {
    id: "five", engines: ["rime-frost", "rime-ice", "qingjian", "libime", "qqpinyin"], role: "fusion", p99: 26.0, bridges: 1,
    top1: { v: 53.6, diff: 0.1, lo: -0.2, hi: 0.3 }, w: { v: 60.2, diff: -0.2, lo: -0.4, hi: 0.0 }, top5: { v: 68.6, diff: -1.4, lo: -1.6, hi: -1.1 },
  },
  {
    id: "nine", engines: ["doubao", "rime-frost", "rime-ice", "qingjian", "libime", "sogou", "xunfei", "qqpinyin", "baidu"], role: "other", p99: 65.5, bridges: 5,
    top1: { v: 52.1, diff: -1.4, lo: -1.6, hi: -1.2 }, w: { v: 58.9, diff: -1.5, lo: -1.6, hi: -1.4 }, top5: { v: 68.5, diff: -1.5, lo: -1.7, hi: -1.4 },
  },
  {
    id: "fast4", engines: ["doubao", "rime-frost", "rime-ice", "libime"], role: "other", p99: 11.9, bridges: 1,
    top1: { v: 52.3, diff: -1.3, lo: -1.5, hi: -1.0 }, w: { v: 57.9, diff: -2.5, lo: -2.7, hi: -2.3 }, top5: { v: 64.0, diff: -6.0, lo: -6.3, hi: -5.7 },
  },
  {
    id: "wanxiang", engines: ["wanxiang"], role: "best", p99: 169.3, bridges: 0,
    top1: { v: 54.1, diff: 0.6, lo: 0.3, hi: 1.0 }, w: { v: 56.0, diff: -4.4, lo: -4.7, hi: -4.1 }, top5: { v: 58.0, diff: -12.0, lo: -12.3, hi: -11.6 },
  },
]
