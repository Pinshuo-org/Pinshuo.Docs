// Behaviour of the homepage demo in the browser: the theme picker (with an automatic rotation), the engine toggles, the highlight
// of the candidate card, and the voice panel's timeline (everyone listens, engines get ready one by one, then either a direct
// commit or the selection card with its countdown). Markup comes from demo-view.ts.

import { CARD_THEMES, THEME_SYSTEM, compute, type Scheme } from "./theme"
import { capsuleHtml, choiceHtml, esc, fill, laneMarks, lanesHtml, paletteCss, pinyinBody, voiceRows, type DemoData } from "./demo-view"

const COUNTDOWN_MS = 4000
const THEME_ORDER = [THEME_SYSTEM, ...CARD_THEMES.map((t) => t.id)]

const reduced = () => matchMedia("(prefers-reduced-motion: reduce)").matches
const siteDark = () => document.documentElement.dataset.theme === "dark"

export function initDemo(root: HTMLElement) {
  const d = JSON.parse(root.dataset.demo ?? "{}") as DemoData
  const c = d.copy
  const $ = <T extends HTMLElement>(sel: string) => root.querySelector<T>(sel)!
  const all = <T extends HTMLElement>(sel: string) => [...root.querySelectorAll<T>(sel)]

  const pinyinOn = new Set(d.pinyinLanes.map((l) => l.id))
  const voiceOn = new Set(d.voiceLanes.map((l) => l.id))
  let theme = THEME_SYSTEM
  let scheme: Scheme = 0
  let hl = 0
  let cycle = 0
  let timers: number[] = []
  let raf = 0

  root.classList.add("is-live")
  all<HTMLButtonElement>(".ph-tile, .ph-seg button, .ph-engine, .ph-cycle").forEach((b) => (b.disabled = false))
  $<HTMLElement>("[data-replay]").hidden = false

  // The endless loops (cursor, listening rings and bars, edge light) stop on request; the CSS reads .is-paused (WCAG 2.2.2).
  const motion = $<HTMLButtonElement>("[data-motion]")
  motion.hidden = false
  motion.addEventListener("click", () => {
    const paused = root.classList.toggle("is-paused")
    motion.textContent = paused ? c.motionPlay : c.motionPause
  })

  // ------------------------------------------------------------ theme
  const cards = all<HTMLElement>(".pq-card")
  function applyTheme() {
    const pal = compute(theme, scheme, siteDark())
    cards.forEach((card) => {
      card.style.cssText = paletteCss(pal, d.pinyinLanes)
      card.dataset.dark = String(pal.dark)
    })
    all<HTMLElement>(".ph-tile").forEach((tile) => tile.setAttribute("aria-checked", String(tile.dataset.themeId === theme)))
    all<HTMLElement>(".ph-seg button").forEach((b) => b.setAttribute("aria-checked", String(Number(b.dataset.scheme) === scheme)))
  }
  // Following the system means following the site's own light/dark switch.
  new MutationObserver(applyTheme).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme"] })

  const stopCycle = () => {
    window.clearInterval(cycle)
    cycle = 0
    const b = $<HTMLButtonElement>(".ph-cycle")
    b.setAttribute("aria-pressed", "false")
    b.textContent = c.cycleOn
  }
  const pickTheme = (id: string) => {
    theme = id
    applyTheme()
  }
  all<HTMLButtonElement>(".ph-tile").forEach((tile) =>
    tile.addEventListener("click", () => {
      stopCycle()
      pickTheme(tile.dataset.themeId!)
    }),
  )
  // Arrow keys move along the tiles like a radio group (the settings panel does the same).
  $<HTMLElement>(".ph-tiles").addEventListener("keydown", (e) => {
    const step = e.key === "ArrowRight" || e.key === "ArrowDown" ? 1 : e.key === "ArrowLeft" || e.key === "ArrowUp" ? -1 : 0
    if (!step) return
    e.preventDefault()
    stopCycle()
    const next = THEME_ORDER[(THEME_ORDER.indexOf(theme) + step + THEME_ORDER.length) % THEME_ORDER.length]
    pickTheme(next)
    all<HTMLButtonElement>(".ph-tile").find((t) => t.dataset.themeId === next)?.focus()
  })
  all<HTMLButtonElement>(".ph-seg button").forEach((b) =>
    b.addEventListener("click", () => {
      scheme = Number(b.dataset.scheme) as Scheme
      applyTheme()
    }),
  )
  $<HTMLButtonElement>(".ph-cycle").addEventListener("click", () => {
    if (cycle) return stopCycle()
    const b = $<HTMLButtonElement>(".ph-cycle")
    b.setAttribute("aria-pressed", "true")
    b.textContent = c.cycleOff
    const next = () => pickTheme(THEME_ORDER[(THEME_ORDER.indexOf(theme) + 1) % THEME_ORDER.length])
    next()
    cycle = window.setInterval(next, 2600)
  })

  // ------------------------------------------------------------ pinyin card
  const pinyinCard = $<HTMLElement>("[data-pq]")
  const pinyinBodyEl = () => pinyinCard.querySelector<HTMLElement>("[data-pq-body]")!
  const why = $<HTMLElement>("[data-pinyin-why]")
  let pinyinIds: string[][] = []

  function renderPinyin() {
    let view = pinyinBody(d, [...pinyinOn], hl)
    if (hl > Math.max(0, view.count - 1)) {
      hl = Math.max(0, view.count - 1)
      view = pinyinBody(d, [...pinyinOn], hl)
    }
    pinyinIds = view.ids
    pinyinBodyEl().innerHTML = view.html
    why.textContent = view.why
  }
  // Moving the highlight redraws nothing: the box slides (a spring in Qt), the rows and engine chips just change class.
  function highlight(i: number) {
    if (i < 0 || i >= pinyinIds.length || i === hl) return
    hl = i
    const list = pinyinCard.querySelector<HTMLElement>(".pq-list")!
    list.style.setProperty("--hl", String(i))
    list.querySelectorAll<HTMLElement>(".pq-row").forEach((row, n) => {
      row.classList.toggle("is-hl", n === i)
      row.setAttribute("aria-selected", String(n === i))
    })
    pinyinCard.querySelectorAll<HTMLElement>(".pq-chip").forEach((chip) => {
      if (!chip.classList.contains("is-out")) chip.classList.toggle("is-lit", pinyinIds[i].includes(chip.dataset.id!))
    })
  }
  pinyinCard.addEventListener("pointerover", (e) => {
    if (e.pointerType !== "mouse") return
    const row = (e.target as HTMLElement).closest<HTMLElement>(".pq-row")
    if (row) highlight(Number(row.dataset.i))
  })
  pinyinCard.addEventListener("click", (e) => {
    const row = (e.target as HTMLElement).closest<HTMLElement>(".pq-row")
    if (row) highlight(Number(row.dataset.i))
  })
  pinyinCard.addEventListener("keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      highlight(Math.min(Math.max(hl + (e.key === "ArrowDown" ? 1 : -1), 0), pinyinIds.length - 1))
    } else if (/^[1-9]$/.test(e.key)) highlight(Number(e.key) - 1)
  })
  let arriveTimer = 0
  pinyinPlay()

  function pinyinPlay() {
    const letters = pinyinCard.querySelector<HTMLElement>(".pq-pre")!
    letters.classList.remove("is-playing")
    void letters.offsetWidth
    letters.classList.add("is-playing")
    pinyinCard.classList.remove("is-arriving")
    void pinyinCard.offsetWidth
    pinyinCard.classList.add("is-arriving")
    settleArrival()
  }
  /** The arrival animation is for the first frame and for replays; later redraws (engine toggles) must not replay it. */
  function settleArrival() {
    window.clearTimeout(arriveTimer)
    arriveTimer = window.setTimeout(() => pinyinCard.classList.remove("is-arriving"), 1100)
  }

  // ------------------------------------------------------------ voice panel
  const vq = $<HTMLElement>("[data-vq]")
  const caption = $<HTMLElement>("[data-voice-caption]")
  const committed = $<HTMLElement>("[data-voice-committed]")
  let sel = 0
  let rows = voiceRows(d, [...voiceOn])

  const later = (fn: () => void, ms: number) => timers.push(window.setTimeout(fn, ms))
  function stopVoice() {
    timers.forEach((t) => window.clearTimeout(t))
    timers = []
    cancelAnimationFrame(raf)
  }
  const swap = (cls: string, html: string) => {
    vq.className = `vq ${cls}`
    vq.innerHTML = html
    // The product's panel springs in each time its content changes shape.
    void vq.offsetWidth
    if (!reduced()) vq.classList.add("is-in")
  }

  function showCommitted(text: string) {
    committed.hidden = false
    committed.textContent = `${c.voiceCommitted}:${text}`
  }

  function commit(i: number) {
    stopVoice()
    const row = rows[i]
    vq.querySelectorAll<HTMLElement>(".vq-row").forEach((r, n) => r.classList.toggle("is-chosen", n === i))
    showCommitted(row.text)
    later(() => swap("is-capsule", capsuleHtml(d)), reduced() ? 0 : 320)
  }

  function chooseSel(i: number) {
    if (i < 0 || i >= rows.length) return
    sel = i
    vq.querySelectorAll<HTMLElement>(".vq-row").forEach((r, n) => r.classList.toggle("is-sel", n === i))
    paintAuto()
  }
  const autoNames = () => rows[sel].names.join(" + ")
  // The selection card's countdown is timed content (WCAG 2.2.1): it holds while the pointer is over the card, while focus is inside
  // it, and while the animation pause button is on. It runs on the time left, so a hold does not eat into it.
  let remaining = COUNTDOWN_MS
  let lastFrame = 0
  const holding = () => root.classList.contains("is-paused") || vq.matches(":hover, :focus-within")
  function paintAuto() {
    const label = vq.querySelector<HTMLElement>("[data-auto]")
    if (!label || label.hidden) return
    label.textContent = fill(holding() ? c.autoPaused : c.autoPick, { s: Math.max(0, Math.ceil(remaining / 1000)), names: autoNames() })
  }

  function showChoice(auto: boolean) {
    sel = 0
    swap("is-choice", choiceHtml(d, rows, sel))
    vq.setAttribute("aria-label", c.choiceTitle)
    vq.querySelectorAll<HTMLButtonElement>(".vq-row").forEach((row) => row.addEventListener("click", () => commit(Number(row.dataset.i))))
    if (!auto) return
    const label = vq.querySelector<HTMLElement>("[data-auto]")!
    const bar = vq.querySelector<HTMLElement>("[data-bar]")!
    label.hidden = false
    bar.hidden = false
    remaining = COUNTDOWN_MS
    lastFrame = performance.now()
    const tick = () => {
      const now = performance.now()
      if (!holding()) remaining -= now - lastFrame
      lastFrame = now
      if (remaining <= 0) return commit(sel)
      bar.style.transform = `scaleX(${remaining / COUNTDOWN_MS})`
      paintAuto()
      raf = requestAnimationFrame(tick)
    }
    tick()
  }

  vq.addEventListener("keydown", (e) => {
    if (!vq.classList.contains("is-choice")) return
    if (e.key === "ArrowDown" || e.key === "ArrowUp") {
      e.preventDefault()
      chooseSel(Math.min(Math.max(sel + (e.key === "ArrowDown" ? 1 : -1), 0), rows.length - 1))
    } else if (e.key === "Enter") {
      e.preventDefault()
      commit(sel)
    } else if (/^[1-9]$/.test(e.key) && Number(e.key) <= rows.length) {
      e.preventDefault()
      commit(Number(e.key) - 1)
    }
  })

  /** One run: everyone listens, each engine gets ready in turn, then the Gateway decides. */
  function playVoice() {
    stopVoice()
    committed.hidden = true
    rows = voiceRows(d, [...voiceOn])
    const lanes = d.voiceLanes.filter((l) => voiceOn.has(l.id))
    if (lanes.length === 0) {
      vq.className = "vq is-empty"
      vq.innerHTML = `<p class="vq-none">${esc(c.empty)}</p>`
      caption.textContent = c.empty
      return
    }
    caption.textContent = rows.length > 1 ? c.voiceChoose : c.voiceAgree
    if (reduced()) {
      if (rows.length > 1) showChoice(false)
      else {
        swap("is-capsule", capsuleHtml(d))
        showCommitted(rows[0].text)
      }
      return
    }

    swap("is-lanes", lanesHtml(d, lanes))
    vq.dataset.phase = "listen"
    const laneEl = (id: string) => vq.querySelector<HTMLElement>(`.vq-lane[data-id="${id}"]`)!
    const state = vq.querySelector<HTMLElement>("[data-state]")!
    const ready = vq.querySelector<HTMLElement>("[data-ready]")!
    const badge = (id: string, st: string, text: string) => {
      const el = laneEl(id)
      el.dataset.st = st
      el.querySelector<HTMLElement>("[data-badge]")!.textContent = text
    }
    const n = lanes.length
    let ended = 0
    let readyCount = 0

    // Text arrives character by character while the key is held.
    const perChar = 120
    lanes.forEach((lane, i) => {
      const chars = Array.from(lane.text)
      const text = laneEl(lane.id).querySelector<HTMLElement>("[data-text]")!
      chars.forEach((_, k) => later(() => (text.textContent = chars.slice(0, k + 1).join("")), 320 + i * 150 + k * perChar))
      ended = Math.max(ended, 320 + i * 150 + chars.length * perChar)
    })
    // The key is released: recognising, then each engine reports at its own moment.
    const release = ended + 350
    later(() => {
      state.textContent = c.recognizing
      vq.dataset.phase = "recognize"
      lanes.forEach((lane) => badge(lane.id, "recognizing", c.stRecognizing))
    }, release)
    lanes.forEach((lane, i) => {
      later(() => {
        badge(lane.id, "ready", c.stReady)
        readyCount++
        // The differing characters are marked once at least two engines have their text.
        const done = lanes.filter((l) => laneEl(l.id).dataset.st === "ready")
        const marked = laneMarks(done.map((l) => l.text))
        done.forEach((l, k) => (laneEl(l.id).querySelector<HTMLElement>("[data-text]")!.innerHTML = marked[k]))
        if (readyCount < n) {
          ready.hidden = false
          ready.textContent = fill(c.readyOf, { n: readyCount, m: n })
        } else ready.hidden = true
      }, release + 500 + i * 330)
    })
    later(() => (rows.length > 1 ? showChoice(true) : commit(0)), release + 500 + (n - 1) * 330 + 900)
  }

  // ------------------------------------------------------------ engine toggles and replay
  all<HTMLButtonElement>(".ph-engine").forEach((b) =>
    b.addEventListener("click", () => {
      const part = b.dataset.part as "pinyin" | "voice"
      const set = part === "pinyin" ? pinyinOn : voiceOn
      const id = b.dataset.id!
      if (set.has(id)) set.delete(id)
      else set.add(id)
      b.setAttribute("aria-pressed", String(set.has(id)))
      b.closest(".ph-engine-item")!.classList.toggle("is-off", !set.has(id))
      if (part === "pinyin") renderPinyin()
      else playVoice()
    }),
  )
  $<HTMLButtonElement>("[data-replay]").addEventListener("click", () => {
    renderPinyin()
    pinyinPlay()
    playVoice()
  })

  // Each part plays when it scrolls into view; the voice timeline starts then.
  const voicePanel = $<HTMLElement>('[data-panel="voice"]')
  const start = () => playVoice()
  if ("IntersectionObserver" in window) {
    const io = new IntersectionObserver(
      (entries) => {
        if (!entries.some((e) => e.isIntersecting)) return
        io.disconnect()
        start()
      },
      { threshold: 0.35 },
    )
    io.observe(voicePanel)
  } else start()

  renderPinyin()
  applyTheme()
}
