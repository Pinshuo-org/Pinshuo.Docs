// The method walkthrough recomputes the vote in the browser with src/components/fusion/method-core.ts. This test checks that it gives
// the same fused lists as experiments/fusion-eval/scripts/fuse_vote.py (stored by method_demo.py as expectedFused), for every case,
// in any engine order, and that the stored differences reproduce the numbers in src/data/fusion-eval.ts.
import assert from "node:assert/strict"
import { readFileSync } from "node:fs"
import test from "node:test"

import { expand, fuse, mean, mulberry32, percentile, rankInEngine, rankOf, resampleMean, resampleMeanFast } from "../src/components/fusion/method-core.ts"

const demo = JSON.parse(readFileSync(new URL("../src/data/fusion-method.json", import.meta.url), "utf8"))

test("the TypeScript vote matches the Python vote on every real case", () => {
  for (const c of demo.cases) {
    const fused = fuse(c.engines)
    const head = fused.slice(0, c.expectedFused.length)
    assert.deepEqual(
      head.map((f) => [f.text, f.consumed, f.votes, Number(f.inv.toFixed(4))]),
      c.expectedFused.map((f) => [f.text, f.cons, f.votes, f.inv]),
      c.id,
    )
    assert.equal(rankOf(fused, c.text, c.letters.length), c.expectedRank, `${c.id} rank`)
  }
})

test("the order of the engines does not change the fused list", () => {
  const rand = mulberry32(7)
  for (const c of demo.cases) {
    const base = fuse(c.engines).map((f) => `${f.text}|${f.consumed}|${f.votes}`)
    for (let round = 0; round < 25; round++) {
      const shuffled = [...c.engines].sort(() => rand() - 0.5)
      assert.deepEqual(fuse(shuffled).map((f) => `${f.text}|${f.consumed}|${f.votes}`), base, c.id)
    }
  }
})

test("the strongest engine's stored rank matches its own list", () => {
  for (const c of demo.cases) {
    const best = c.engines.find((e) => e.id === "wanxiang")
    assert.equal(rankInEngine(best.list, c.text, c.letters.length), c.bestRank, c.id)
  }
})

test("the stored differences reproduce the report's mean differences", () => {
  assert.equal(demo.sample, 35000)
  assert.equal(Number((mean(demo.diffs.top1) * 100).toFixed(1)), -0.6)
  assert.equal(Number((mean(demo.diffs.weighted) * 20).toFixed(1)), 4.4)
})

test("the fast resample draws the same sequence as the plain one", () => {
  const values = expand(demo.diffs.weighted)
  const rand = mulberry32(20261213)
  const state = { a: 20261213 }
  for (let i = 0; i < 3; i++) assert.equal(resampleMeanFast(values, state), resampleMean(values, rand))
})

test("the browser bootstrap lands inside the report's intervals", () => {
  const state = { a: 20261213 }
  const check = (counts, scale, lo, hi) => {
    const values = expand(counts)
    const means = Array.from({ length: 300 }, () => resampleMeanFast(values, state) * scale).sort((a, b) => a - b)
    const pLo = percentile(means, 0.025)
    const pHi = percentile(means, 0.975)
    assert.ok(Math.abs(pLo - lo) < 0.2 && Math.abs(pHi - hi) < 0.2, `${pLo.toFixed(2)} ${pHi.toFixed(2)} vs ${lo} ${hi}`)
  }
  check(demo.diffs.top1, 100, -1.0, -0.2)
  check(demo.diffs.weighted, 20, 4.1, 4.7)
})
