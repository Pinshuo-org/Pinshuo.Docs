import { test } from "node:test"
import assert from "node:assert/strict"

import { CARD_THEMES, compute, contrast } from "../src/components/home/theme.ts"

// Expected values were produced by the product's own theme.rs (frontends/ui/src/theme.rs) for the same inputs.
const FROM_RUST = {
  "system:dark": { surface: "#2d3033", text: "#fcfcfc", mute: "#9fa0a2", accent: "#3daee9", onAccent: "#101214", hl: "#314e5f", hlText: "#fcfcfc", capBg: "#496372", capText: "#d7dde0" },
  "system:light": { surface: "#fbfbfb", text: "#232627", mute: "#707272", accent: "#3daee9", onAccent: "#101214", hl: "#daeef8", hlText: "#232627", capBg: "#c4d6df", capText: "#535b5e" },
  "indigo:dark": { surface: "#202336", text: "#e7e9f7", mute: "#8d90a0", accent: "#8794ff", onAccent: "#101214", hl: "#393e66", hlText: "#e7e9f7", capBg: "#4e5378", capText: "#cacddc" },
  "rouge:light": { surface: "#fbeff2", text: "#3d1c27", mute: "#756268", accent: "#c22d5a", onAccent: "#ffffff", hl: "#f1ced8", hlText: "#3d1c27", capBg: "#dcb9c3", capText: "#62434d" },
}

test("the homepage demo computes the same colours as the product's theme.rs", () => {
  for (const [key, want] of Object.entries(FROM_RUST)) {
    const [id, scheme] = key.split(":")
    const got = compute(id, scheme === "light" ? 1 : 2, true)
    for (const [role, value] of Object.entries(want)) assert.equal(got[role], value, `${key} ${role}`)
  }
})

test("there are five themes, and every role stays readable in both variants", () => {
  assert.deepEqual(CARD_THEMES.map((t) => t.id), ["dai", "indigo", "amber", "rouge", "moss"])
  const rgb = (s) => [1, 3, 5].map((i) => parseInt(s.slice(i, i + 2), 16))
  for (const t of CARD_THEMES) {
    for (const scheme of [1, 2]) {
      const c = compute(t.id, scheme, true)
      assert.equal(c.dark, scheme === 2, `${t.id} variant`)
      assert.ok(contrast(rgb(c.text), rgb(c.surface)) >= 7, `${t.id}/${scheme} text`)
      assert.ok(contrast(rgb(c.mute), rgb(c.surface)) >= 4.5, `${t.id}/${scheme} mute`)
      assert.ok(contrast(rgb(c.hlText), rgb(c.hl)) >= 7, `${t.id}/${scheme} highlighted row`)
      assert.ok(contrast(rgb(c.onAccent), rgb(c.accent)) >= 4.5, `${t.id}/${scheme} number badge`)
    }
  }
})

test("the scheme setting wins over the system, and auto follows it", () => {
  assert.equal(compute("amber", 0, true).dark, true)
  assert.equal(compute("amber", 0, false).dark, false)
  assert.equal(compute("amber", 1, true).dark, false)
  assert.equal(compute("amber", 2, false).dark, true)
  assert.equal(compute("system", 0, false).surface, "#fbfbfb")
  assert.equal(compute("nonsense", 2, false).surface, compute("system", 2, false).surface, "an unknown theme means follow the system")
})
