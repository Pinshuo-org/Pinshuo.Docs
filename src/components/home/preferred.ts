// The ranking behind the homepage demo. It follows the Gateway's documented rule (decisions 0009 and 0018 in the product
// repository) on fixed, illustrative data. It is not a recording of real engines.

export interface Candidate {
  text: string
  /** Pinyin letters this candidate consumes from the pre-edit. */
  consumed: number
}

export interface PinyinLane {
  id: string
  name: string
  badge: string
  /** The engine's colour in the product's candidate card and voice panel (frontends/ui/src/engines.rs). */
  color: string
  items: Candidate[]
}

export interface Ranked {
  text: string
  consumed: number
  engines: string[]
  level: "A" | "B"
  majority: boolean
}

export interface PinyinResult {
  ranked: Ranked[]
  /** `anchor`: the main engine's own first item; `consensus`: more than half of the engines agree; null: no label. */
  label: "anchor" | "consensus" | null
  participants: number
}

const CJK = /[㐀-鿿]/

export function rankPinyin(lanes: PinyinLane[], active: string[], total: number, limit = 5): PinyinResult {
  const live = lanes.filter((lane) => active.includes(lane.id))
  const participants = live.length
  if (participants === 0) return { ranked: [], label: null, participants }

  const seen = new Map<string, { text: string; consumed: number; engines: string[]; ranks: number[]; priority: number; firstOf: number }>()
  live.forEach((lane, priority) => {
    lane.items.forEach((item, index) => {
      const key = `${item.text}|${item.consumed}`
      let entry = seen.get(key)
      if (!entry) {
        entry = { text: item.text, consumed: item.consumed, engines: [], ranks: [], priority, firstOf: 0 }
        seen.set(key, entry)
      }
      if (entry.engines.includes(lane.id)) return
      entry.engines.push(lane.id)
      entry.ranks.push(index + 1)
      if (index === 0) entry.firstOf += 1
    })
  })

  const toRanked = (entry: { text: string; consumed: number; engines: string[]; ranks: number[] }): Ranked => {
    const whole = entry.consumed === total && CJK.test(entry.text)
    const level = whole && (entry.ranks.some((rank) => rank <= 5) || entry.engines.length >= 2) ? "A" : "B"
    return { text: entry.text, consumed: entry.consumed, engines: entry.engines, level, majority: entry.engines.length * 2 > participants }
  }

  const entries = [...seen.values()]
  if (participants === 1) {
    return { ranked: entries.slice(0, limit).map(toRanked), label: null, participants }
  }

  const rrf = (ranks: number[]) => ranks.reduce((sum, rank) => sum + 1 / (60 + rank), 0)
  const scored = entries.map((entry) => ({ entry, ranked: toRanked(entry), score: rrf(entry.ranks) }))
  scored.sort((a, b) => {
    if (a.ranked.level !== b.ranked.level) return a.ranked.level === "A" ? -1 : 1
    if (a.ranked.majority !== b.ranked.majority) return a.ranked.majority ? -1 : 1
    if (a.entry.consumed !== b.entry.consumed) return b.entry.consumed - a.entry.consumed
    if (a.score !== b.score) return b.score - a.score
    if (a.entry.priority !== b.entry.priority) return a.entry.priority - b.entry.priority
    return Math.min(...a.entry.ranks) - Math.min(...b.entry.ranks)
  })

  const bestLevel = scored[0].ranked.level
  const anchorFirst = live[0].items[0]
  const anchor = anchorFirst ? scored.find((s) => s.entry.text === anchorFirst.text && s.entry.consumed === anchorFirst.consumed) : undefined
  let first = scored[0]
  let label: PinyinResult["label"] = null
  if (anchor && anchor.ranked.level === bestLevel) {
    first = anchor
    label = "anchor"
    const challenger = scored.find((s) => s.ranked.level === bestLevel && s.entry.firstOf * 2 > participants)
    if (challenger && challenger !== anchor) {
      first = challenger
      label = "consensus"
    }
  }
  const rest = scored.filter((s) => s !== first)
  return { ranked: [first, ...rest].slice(0, limit).map((s) => s.ranked), label, participants }
}

export interface VoiceLane {
  id: string
  name: string
  badge: string
  color: string
  text: string
}

export interface VoiceGroup {
  text: string
  engines: string[]
}

const DIGITS: Record<string, string> = { 零: "0", 〇: "0", 一: "1", 二: "2", 三: "3", 四: "4", 五: "5", 六: "6", 七: "7", 八: "8", 九: "9" }

/** Compare-before-merge normalisation: no punctuation or spaces, lower case, 他/她/它 alike, Chinese digits as digits. */
export function normalizeVoice(text: string): string {
  return text
    .toLowerCase()
    .replace(/[\s\p{P}\p{S}]/gu, "")
    .replace(/[她它]/g, "他")
    .replace(/[零〇一二三四五六七八九]/g, (c) => DIGITS[c] ?? c)
}

export function groupVoice(lanes: VoiceLane[], active: string[]): VoiceGroup[] {
  const groups = new Map<string, VoiceGroup>()
  for (const lane of lanes) {
    if (!active.includes(lane.id) || !lane.text) continue
    const key = normalizeVoice(lane.text)
    const group = groups.get(key)
    if (group) group.engines.push(lane.id)
    else groups.set(key, { text: lane.text, engines: [lane.id] })
  }
  return [...groups.values()]
}
