import { test } from "node:test"
import assert from "node:assert/strict"

import { align, units } from "../src/components/home/voicediff.ts"

const joined = (a, r) => a.columns.map((c) => c.cells[r]).join("")

test("punctuation and spaces are not keys, but stay in the text", () => {
  assert.deepEqual(units("Hi, 3点。").map((u) => u.key), ["hi", "3", "点"])
  assert.equal(units("Hi, 3点。").map((u) => u.text).join(""), "Hi, 3点。")
})

test("an extra character shows up as one differing column and the unchanged part stays whole", () => {
  const a = align(["下午三点开会", "下午三点开会议"])
  assert.equal(a.aligned, true)
  assert.equal(a.differences, 1)
  assert.deepEqual(a.columns, [
    { diff: false, cells: ["下午三点开会", "下午三点开会"] },
    { diff: true, cells: ["", "议"] },
  ])
})

test("a replaced character is one differing column with both versions, and every row's cells rebuild its text", () => {
  const a = align(["下午3点开会。", "下午三点开会议"])
  assert.equal(a.differences, 2)
  assert.equal(joined(a, 0), "下午3点开会。")
  assert.equal(joined(a, 1), "下午三点开会议")
  assert.deepEqual(a.columns[1], { diff: true, cells: ["3", "三"] })
})

test("rows that share too little are not marked", () => {
  const a = align(["今天天气很好", "明早八点出发"])
  assert.equal(a.aligned, false)
  assert.equal(a.differences, 0)
})

test("rows that differ only by case or punctuation have no differences", () => {
  const a = align(["Hello world", "hello, world!"])
  assert.equal(a.differences, 0)
})
