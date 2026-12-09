// The candidate card's colours, ported from the product's theme.rs (frontends/ui/src/theme.rs in the product repository) so the
// homepage demo paints the same colours as the real Qt card. Same five paired themes, same contrast rules, same rounding.
// Keep the numbers in step with theme.rs; theme.test.mjs pins a few of them.

export type Rgb = [number, number, number]

const WHITE: Rgb = [255, 255, 255]
const BLACK: Rgb = [0, 0, 0]
/** Breeze (window background, text, accent): what "follow the system" resolves to when nothing else is known. */
const BREEZE_DARK: [Rgb, Rgb, Rgb] = [[32, 35, 38], [252, 252, 252], [61, 174, 233]]
const BREEZE_LIGHT: [Rgb, Rgb, Rgb] = [[239, 240, 241], [35, 38, 39], [61, 174, 233]]

const rgb = (v: number): Rgb => [(v >> 16) & 0xff, (v >> 8) & 0xff, v & 0xff]

export interface Variant {
  surface: Rgb
  text: Rgb
  accent: Rgb
}

export interface CardTheme {
  id: string
  dark: Variant
  light: Variant
}

const variant = (surface: number, text: number, accent: number): Variant => ({ surface: rgb(surface), text: rgb(text), accent: rgb(accent) })

/** The setting value for "follow the system colours". */
export const THEME_SYSTEM = "system"

export const CARD_THEMES: CardTheme[] = [
  { id: "dai", dark: variant(0x1b2628, 0xe4efee, 0x43bfb0), light: variant(0xf0f6f5, 0x1a2b2d, 0x0e7d73) },
  { id: "indigo", dark: variant(0x202336, 0xe7e9f7, 0x8794ff), light: variant(0xf1f2fb, 0x1e2243, 0x4150d6) },
  { id: "amber", dark: variant(0x2a2319, 0xf4ead9, 0xeeaa45), light: variant(0xfaf3e6, 0x3b2c12, 0xa35c00) },
  { id: "rouge", dark: variant(0x2c1f25, 0xf6e7ec, 0xf27a9a), light: variant(0xfbeff2, 0x3d1c27, 0xc22d5a) },
  { id: "moss", dark: variant(0x212819, 0xe9f1e2, 0x98d36e), light: variant(0xf2f6ea, 0x232d1c, 0x4b7a1c) },
]

export const cardTheme = (id: string) => CARD_THEMES.find((t) => t.id === id)

const lin = (v: number) => {
  v /= 255
  return v <= 0.04045 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4
}
const lum = (c: Rgb) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2])
export const contrast = (a: Rgb, b: Rgb) => {
  const [la, lb] = [lum(a), lum(b)]
  return (Math.max(la, lb) + 0.05) / (Math.min(la, lb) + 0.05)
}
const mix = (a: Rgb, b: Rgb, t: number): Rgb => [a[0] * (1 - t) + b[0] * t, a[1] * (1 - t) + b[1] * t, a[2] * (1 - t) + b[2] * t]

/** Push fg away from bg (towards white on a dark ground, black on a light one) until the contrast reaches target. */
function ensure(fg: Rgb, bg: Rgb, target: number): Rgb {
  const pole = lum(bg) < 0.4 ? WHITE : BLACK
  for (let step = 0; step <= 20; step++) {
    const c = mix(fg, pole, step / 20)
    if (contrast(c, bg) >= target) return c
  }
  return pole
}

export const hex = (c: Rgb) => {
  const q = (v: number) => Math.min(255, Math.max(0, Math.round(v))).toString(16).padStart(2, "0")
  return `#${q(c[0])}${q(c[1])}${q(c[2])}`
}

/** Every colour role the card reads (the `pal` object in main.qml). */
export interface Palette {
  dark: boolean
  surface: string
  text: string
  mute: string
  accent: string
  onAccent: string
  hl: string
  hlText: string
  capBg: string
  capText: string
  fresh: string
  pending: string
}

function build(surface: Rgb, fg: Rgb, accent: Rgb): Palette {
  const dark = lum(surface) < 0.4
  // A little above the standard: rounding to hex loses a few hundredths of contrast.
  const text = ensure(fg, surface, 7.1)
  const mute = ensure(mix(text, surface, 0.45), surface, 4.6)
  const onAccent: Rgb = contrast(WHITE, accent) >= contrast(BLACK, accent) ? WHITE : [16, 18, 20]
  const hl = mix(surface, accent, dark ? 0.24 : 0.17)
  const capBg = mix(hl, text, 0.12)
  return {
    dark,
    surface: hex(surface),
    text: hex(text),
    mute: hex(mute),
    accent: hex(accent),
    onAccent: hex(onAccent),
    hl: hex(hl),
    hlText: hex(ensure(text, hl, 7.1)),
    capBg: hex(capBg),
    capText: hex(ensure(mix(text, capBg, 0.3), capBg, 4.6)),
    fresh: hex(ensure(accent, surface, 3.1)),
    pending: hex(ensure(accent, surface, 4.6)),
  }
}

/** The setting "candidate-scheme": 0 follow the system, 1 light, 2 dark. */
export type Scheme = 0 | 1 | 2

/**
 * `theme` is a setting value (`system` or one of the five ids). `systemDark` stands in for the desktop's colour scheme,
 * which on this page is the visitor's own (the site's light/dark switch).
 */
export function compute(theme: string, scheme: Scheme, systemDark: boolean): Palette {
  const t = cardTheme(theme)
  const dark = scheme === 0 ? systemDark : scheme === 2
  if (t) {
    const v = dark ? t.dark : t.light
    return build(v.surface, v.text, v.accent)
  }
  const [bg, fg, accent] = dark ? BREEZE_DARK : BREEZE_LIGHT
  return build(lum(bg) < 0.4 ? mix(bg, WHITE, 0.06) : mix(bg, WHITE, 0.72), fg, accent)
}
