// Small helpers shared by the fusion report figures. Everything runs at build time; the figures ship no JavaScript.
import type { Engine, Locale } from "../../data/fusion-eval"

export type { Locale }

export const pick = <T>(locale: Locale, zh: T, en: T): T => (locale === "zh-CN" ? zh : en)

/** Linear scale from the data domain [d0, d1] to the pixel range [r0, r1]. */
export const lin = (d0: number, d1: number, r0: number, r1: number) => (v: number) => r0 + ((v - d0) * (r1 - r0)) / (d1 - d0)

/** One decimal, with the real minus sign. */
export const f1 = (v: number) => (Math.abs(v) < 0.05 ? "0.0" : v.toFixed(1).replace("-", "−"))
/** Signed difference: +4.4, −0.6. */
export const sgn = (v: number) => (Math.abs(v) < 0.05 ? "0.0" : (v > 0 ? "+" : "−") + Math.abs(v).toFixed(1))
export const ci = (lo: number, hi: number) => `[${sgn(lo)}, ${sgn(hi)}]`
export const engineName = (e: Pick<Engine, "zh" | "en">, locale: Locale) => (locale === "zh-CN" ? e.zh : e.en)

/** Pushes label positions apart so neighbouring labels keep at least `gap` pixels; positions stay inside [lo, hi]. */
export function spread(ys: number[], gap: number, lo: number, hi: number): number[] {
  const order = ys.map((_, i) => i).sort((a, b) => ys[a] - ys[b])
  const out = order.map((i) => ys[i])
  for (let pass = 0; pass < 80; pass++) {
    let moved = false
    for (let k = 1; k < out.length; k++) {
      const d = out[k] - out[k - 1]
      if (d < gap - 0.01) {
        const s = (gap - d) / 2
        out[k - 1] -= s
        out[k] += s
        moved = true
      }
    }
    out[0] = Math.max(out[0], lo)
    out[out.length - 1] = Math.min(out[out.length - 1], hi)
    if (!moved) break
  }
  const res: number[] = new Array(ys.length)
  order.forEach((i, k) => (res[i] = out[k]))
  return res
}

/** 1-based competition rank of each value, highest first. */
export function ranks(values: number[]): number[] {
  return values.map((v) => 1 + values.filter((w) => w > v).length)
}
