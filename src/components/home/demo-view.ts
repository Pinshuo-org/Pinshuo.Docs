// Markup for the homepage demo: the candidate card and the multi-engine voice panel, drawn to match the product's Qt Quick
// helper process (frontends/ui/qml/main.qml in the product repository). Sizes are the Qt sizes in CSS pixels at the default
// font (20 px), and colours come from theme.ts or from the fixed palette main.qml uses for the voice panel.
// Everything here returns strings, so the same code renders the page at build time and re-renders it in the browser.

import type { DemoCopy } from "../../data/home"
import { groupVoice, rankPinyin, type PinyinLane, type VoiceLane } from "./preferred"
import { CARD_THEMES, THEME_SYSTEM, compute, hex, type Palette, type Rgb } from "./theme"
import { align, type Aligned } from "./voicediff"

export interface DemoData {
  copy: DemoCopy
  pinyinLanes: PinyinLane[]
  pinyinTotal: number
  voiceLanes: VoiceLane[]
}

/** What the pre-edit line shows for the example input "nihaoshijie" (fcitx5 splits it into syllables). */
export const PREEDIT = "ni'hao'shi'jie"

export const esc = (text: string) => text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;")
export const fill = (text: string, values: Record<string, string | number>) => text.replace(/\{(\w+)\}/g, (_, key) => String(values[key]))

const rgbOf = (c: string): Rgb => [parseInt(c.slice(1, 3), 16), parseInt(c.slice(3, 5), 16), parseInt(c.slice(5, 7), 16)]
const mixRgb = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t]
const rgba = (c: Rgb, a: number) => `rgb(${Math.round(c[0])} ${Math.round(c[1])} ${Math.round(c[2])} / ${a})`

// ---------------------------------------------------------------- candidate card

/** On a light card the engines' bright colours are too pale, so the product darkens them (main.qml dotTone). */
const tone = (color: string, dark: boolean) => (dark ? color : hex(rgbOf(color).map((v) => v / 1.45) as Rgb))

/** The CSS custom properties of one palette: the card's colours and one tone per pinyin engine. */
export function paletteCss(p: Palette, lanes: PinyinLane[]): string {
  const vars: Record<string, string> = {
    "--pq-surface": p.surface,
    "--pq-text": p.text,
    "--pq-mute": p.mute,
    "--pq-accent": p.accent,
    "--pq-on": p.onAccent,
    "--pq-hl": p.hl,
    "--pq-hltext": p.hlText,
    "--pq-capbg": p.capBg,
    "--pq-captext": p.capText,
    "--pq-shadow": p.dark ? "0.1" : "0.05",
  }
  for (const lane of lanes) vars[`--tone-${lane.id}`] = tone(lane.color, p.dark)
  return Object.entries(vars).map(([k, v]) => `${k}:${v}`).join(";")
}

export interface PinyinView {
  html: string
  count: number
  /** The line under the card: why the first candidate is first. */
  why: string
  /** Which engines gave the candidate at each row, for painting the highlight without redrawing. */
  ids: string[][]
}

/** The rows and the engine strip of the candidate card. */
export function pinyinBody(d: DemoData, active: string[], hl: number): PinyinView {
  const c = d.copy
  const result = rankPinyin(d.pinyinLanes, active, d.pinyinTotal)
  const { ranked } = result
  const row = Math.min(Math.max(0, hl), Math.max(0, ranked.length - 1))
  const pref = result.label === "anchor" ? c.tagAnchor : result.label === "consensus" ? c.tagConsensus : ""
  const lit = ranked[row]?.engines ?? []

  const rows = ranked
    .map((item, i) => {
      const dots = d.pinyinLanes
        .map((lane) => {
          const state = !active.includes(lane.id) ? "is-out" : item.engines.includes(lane.id) ? "is-has" : "is-no"
          return `<i class="pq-dot ${state}" style="--tone:var(--tone-${lane.id})"></i>`
        })
        .join("")
      const everyone = active.length >= 2 && item.engines.length >= active.length
      const chip = i === 0 && pref ? `<span class="pq-pref${result.label === "consensus" ? " is-consensus" : ""}">${esc(pref)}</span>` : ""
      return (
        `<div class="pq-row${i === row ? " is-hl" : ""}" role="option" aria-selected="${i === row}" data-i="${i}" data-ids="${item.engines.join(" ")}" style="--i:${i}">` +
        `<span class="pq-no">${i + 1}</span><span class="pq-txt">${esc(item.text)}</span>${chip}<span class="pq-fill"></span>` +
        `<span class="pq-matrix${everyone ? " is-all" : ""}" aria-hidden="true">${dots}</span>` +
        `<span class="pq-cap">${esc(c.spaceKey)}</span></div>`
      )
    })
    .join("")

  const chips = d.pinyinLanes
    .map((lane) => {
      const on = active.includes(lane.id)
      const state = !on ? " is-out" : lit.includes(lane.id) ? " is-lit" : ""
      return `<span class="pq-chip${state}" data-id="${lane.id}" style="--tone:var(--tone-${lane.id})"><i class="pq-chipdot"></i>${esc(lane.name)}${on ? "" : ` ${esc(c.exited)}`}</span>`
    })
    .join("")

  let why = c.empty
  if (ranked.length > 0) {
    if (result.participants === 1) why = c.pinyinSingle
    else why = fill(ranked[0].level === "A" ? c.whyWhole : c.whyPart, { n: ranked[0].engines.length, m: result.participants })
  }
  const html =
    `<div class="pq-list" role="listbox" style="--hl:${row};--rows:${ranked.length}"><i class="pq-hlbox"></i>${rows}</div>` +
    `<div class="pq-foot">${chips}</div>`
  return { html, count: ranked.length, why, ids: ranked.map((item) => item.engines) }
}

/** The whole card: the pre-edit line, then the body. */
export function pinyinCard(d: DemoData, active: string[], hl: number): PinyinView {
  const letters = Array.from(PREEDIT).map((ch, i) => `<span style="--n:${i}">${esc(ch)}</span>`).join("")
  const body = pinyinBody(d, active, hl)
  return { ...body, html: `<div class="pq-pre" aria-hidden="true">${letters}<i class="pq-cursor"></i></div><div data-pq-body>${body.html}</div>` }
}

/** The theme tile's miniature card (SettingsPanel.qml MiniCard), drawn from the same palette the card uses. */
function mini(p: Palette, cls: string): string {
  const vars = `--m-surface:${p.surface};--m-mute:${p.mute};--m-hl:${p.hl};--m-accent:${p.accent};--m-on:${p.onAccent};--m-hltext:${p.hlText};--m-text:${p.text}`
  return `<span class="ph-mini ${cls}" style="${vars}" aria-hidden="true"><span class="ph-mini-hl"><b>1</b>拼说</span><span class="ph-mini-row"><u>2</u>品说</span></span>`
}

/** The theme picker's tiles: "follow the system" first (one card whose scheme follows the page), then the five pairs. */
export function themeTiles(d: DemoData): string {
  const c = d.copy
  const system =
    `<button type="button" class="ph-tile ph-tile-system" role="radio" aria-checked="false" data-theme-id="${THEME_SYSTEM}" disabled>` +
    `<span class="ph-minis">${mini(compute(THEME_SYSTEM, 2, true), "is-dark")}${mini(compute(THEME_SYSTEM, 1, false), "is-light")}</span>` +
    `<span class="ph-tile-name">${esc(c.themeSystem)}</span></button>`
  const rest = CARD_THEMES.map((t) => {
    const name = c.themeNames[t.id] ?? t.id
    return (
      `<button type="button" class="ph-tile" role="radio" aria-checked="false" aria-label="${esc(name)}, ${esc(c.themeDarkLight)}" data-theme-id="${t.id}" disabled>` +
      `<span class="ph-minis">${mini(compute(t.id, 2, true), "")}${mini(compute(t.id, 1, false), "")}</span>` +
      `<span class="ph-tile-name">${esc(name)}</span></button>`
    )
  }).join("")
  return system + rest
}

/** CSS for the default state (follow the system, auto), so the page is right before any script runs. */
export function defaultThemeCss(lanes: PinyinLane[]): string {
  return `.pq-card{${paletteCss(compute(THEME_SYSTEM, 1, false), lanes)}}:root[data-theme="dark"] .pq-card{${paletteCss(compute(THEME_SYSTEM, 2, true), lanes)}}`
}

// ---------------------------------------------------------------- voice panel

const INK: Rgb = [0x17, 0x19, 0x1d]

export interface VoiceRow {
  ids: string[]
  names: string[]
  colors: string[]
  text: string
}

/** The Gateway's grouping of what the active engines heard: one row per distinct normalised text. */
export function voiceRows(d: DemoData, active: string[]): VoiceRow[] {
  const byId = new Map(d.voiceLanes.map((lane) => [lane.id, lane]))
  return groupVoice(d.voiceLanes, active).map((group) => ({
    ids: group.engines,
    names: group.engines.map((id) => byId.get(id)!.name),
    colors: group.engines.map((id) => byId.get(id)!.color),
    text: group.text,
  }))
}

// How a merged row spreads its engines' colours across the row (main.qml columnPos and columnColor).
function columnPos(n0: number, idx: number): number {
  const n = Math.min(n0, 5)
  if (n <= 1) return idx === 0 ? 0 : 1
  const col = Math.floor(idx / 2)
  if (col >= n) return 1
  const w = 1 / n
  const inset = w * 0.3
  if (idx % 2 === 1) return col === n - 1 ? 1 : (col + 1) * w - inset
  return col === 0 ? 0 : col * w + inset
}

function gradient(colors: string[], paint: (c: Rgb) => string): string {
  const n = Math.min(colors.length, 5)
  const stops: string[] = []
  for (let idx = 0; idx < Math.max(2, n * 2); idx++) {
    const col = Math.min(Math.floor(idx / 2), Math.max(0, n - 1))
    stops.push(`${paint(rgbOf(colors[col] || "#9aa0a8"))} ${(columnPos(colors.length, idx) * 100).toFixed(1)}%`)
  }
  return `linear-gradient(90deg, ${stops.join(", ")})`
}

const tintOnInk = (alpha: number) => (c: Rgb) => hex(mixRgb(INK, c, alpha))

function diffLabel(c: DemoCopy, rows: number, a: Aligned): { text: string; warn: boolean } {
  const two = rows <= 2
  if (!a.aligned) return { text: two ? c.farTwo : c.farAll, warn: false }
  if (a.differences > 0) return { text: fill(c.diffCount, { n: a.differences }), warn: true }
  return { text: two ? c.sameTwo : c.sameAll, warn: false }
}

function slot(col: { diff: boolean; cells: string[] }, r: number): string {
  const ghosts = col.cells.map((cell, o) => (o === r ? "" : `<span class="vq-ghost" aria-hidden="true">${esc(cell || " ")}</span>`)).join("")
  const mine = col.cells[r]
  if (!col.diff) return `<span class="vq-slot"><span class="vq-same">${esc(mine)}</span>${ghosts}</span>`
  return `<span class="vq-slot is-diff">${mine === "" ? `<i class="vq-gapbar"></i>` : `<span class="vq-chg">${esc(mine)}</span>`}${ghosts}</span>`
}

const SIZE = { left: 72, leftMerged: 96 }

/** The selection card: one row per distinct text, the differing characters lined up in the same column of every row. */
export function choiceHtml(d: DemoData, rows: VoiceRow[], sel: number): string {
  const c = d.copy
  const a = align(rows.map((r) => r.text))
  const label = diffLabel(c, rows.length, a)
  const merged = rows.some((r) => r.ids.length > 1)
  const keys = rows.map((_, i) => i + 1).join(" ")

  const body = rows
    .map((row, i) => {
      const isMerged = row.ids.length > 1
      const names = row.names.map((n, k) => `<span style="color:${row.colors[k]}">${esc(n)}</span>`).join(`<span class="vq-plus"> + </span>`)
      const text = a.aligned ? a.columns.map((col) => slot(col, i)).join("") : `<span class="vq-plain">${esc(row.text)}</span>`
      const first = rgbOf(row.colors[0] || "#9aa0a8")
      const style =
        `--g:${gradient(row.colors, tintOnInk(0.13))};--gs:${gradient(row.colors, tintOnInk(0.17))};--gh:${gradient(row.colors, tintOnInk(0.18))};` +
        `--bd:${isMerged ? gradient(row.colors, (col) => rgba(col, 0.38)) : `linear-gradient(${rgba(first, 0.36)}, ${rgba(first, 0.36)})`};` +
        `--bdh:${isMerged ? gradient(row.colors, (col) => rgba(col, 0.62)) : `linear-gradient(${rgba(first, 0.62)}, ${rgba(first, 0.62)})`}`
      return (
        `<button type="button" class="vq-row${i === sel ? " is-sel" : ""}" data-i="${i}" style="${style}" aria-label="${esc(row.names.join(" + "))}: ${esc(row.text)}">` +
        `<span class="vq-left"><span class="vq-names">${names}</span><span class="vq-no">${i + 1}</span></span>` +
        `<span class="vq-text${a.aligned ? "" : " is-plain"}">${text}</span></button>`
      )
    })
    .join("")

  return (
    `<div class="vq-head is-choice"><i class="vq-hollow"></i><span class="vq-title">${esc(c.choiceTitle)}</span>` +
    `<span class="vq-auto" data-auto hidden></span><span class="vq-diff${label.warn ? " is-warn" : ""}">${esc(label.text)}</span><i class="vq-bar" data-bar hidden></i></div>` +
    `<div class="vq-rows" style="--left:${merged ? SIZE.leftMerged : SIZE.left}px">${body}</div>` +
    `<div class="vq-foot"><span class="vq-keys">` +
    `<span><kbd>${keys}</kbd>${esc(c.keySelect)}</span><span><kbd>↑ ↓</kbd>${esc(c.keySwitch)}</span><span><kbd>Enter</kbd>${esc(c.keyConfirm)}</span></span>` +
    `<span class="vq-cancel">${esc(c.cancel)}<kbd>Esc</kbd></span></div>`
  )
}

/** The per-engine lanes while everybody is still listening. The page then updates the pieces in place, so animations keep running. */
export function lanesHtml(d: DemoData, lanes: VoiceLane[]): string {
  const c = d.copy
  const rows = lanes
    .map(
      (lane) =>
        `<div class="vq-lane" data-id="${lane.id}" data-st="listen" style="--hue:${lane.color}">` +
        `<span class="vq-lleft"><span class="vq-lname"><i></i>${esc(lane.name)}</span>` +
        `<span class="vq-lst"><span class="vq-ind"><span class="vq-eq"><i></i><i></i><i></i><i></i><i></i></span><span class="vq-dots"><i></i><i></i><i></i></span>` +
        `<svg class="vq-tick" viewBox="0 0 14 14" width="14" height="14" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M2 7.5l3.5 3.5L12 3.5" /></svg></span>` +
        `<span class="vq-badge" data-badge>${esc(c.stListen)}</span></span></span>` +
        `<span class="vq-ltext" data-text><span class="vq-hint">…</span></span><i class="vq-edge"></i></div>`,
    )
    .join("")
  return (
    `<div class="vq-head is-lanes"><span class="vq-orb"><i></i><i></i><b></b></span>` +
    `<span class="vq-bars"><i></i><i></i><i></i><i></i><i></i><i></i><i></i></span>` +
    `<span class="vq-state" data-state>${esc(c.listening)}</span><span class="vq-ready" data-ready hidden></span></div>` +
    `<div class="vq-lanes">${rows}</div><div class="vq-pad"></div>`
  )
}

/** After a result is committed the panel is the small capsule with the green check. */
export function capsuleHtml(d: DemoData): string {
  return (
    `<span class="vq-done"><svg class="vq-check" viewBox="0 0 20 20" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4.5 10.5l4 4 7-8.5" /></svg>` +
    `<span>${esc(d.copy.capsuleDone)}</span></span>`
  )
}

/** Marks for the lanes once they are ready: the characters that differ from the others, as the product underlines them. */
export function laneMarks(texts: string[]): string[] {
  const a = align(texts)
  if (!a.aligned || a.differences === 0) return texts.map((t) => esc(t))
  return texts.map((_, r) =>
    a.columns
      .map((col) => (col.diff ? `<span class="vq-w">${col.cells[r] === "" ? "&#8194;" : esc(col.cells[r])}</span>` : esc(col.cells[r])))
      .join(""),
  )
}
