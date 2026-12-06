import { test } from "node:test"
import assert from "node:assert/strict"
import fs from "node:fs"
import os from "node:os"
import path from "node:path"

import { buildDocsSidebar } from "../src/config/sidebar.ts"

const SECTIONS = [
  { kind: "link", slug: "product-overview", label: "产品概览", en: "Product Overview" },
  { kind: "group", directory: "user-guide", label: "使用指南", en: "User Guide" },
  { kind: "group", directory: "faq", label: "常见问题", en: "FAQ" },
]

test("a group with no pages is omitted from the sidebar, and groups with pages are kept", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pinshuo-sidebar-"))
  try {
    fs.writeFileSync(path.join(tmp, "product-overview.mdx"), "---\ntitle: x\n---\n", "utf8")
    fs.mkdirSync(path.join(tmp, "user-guide"))
    fs.writeFileSync(path.join(tmp, "user-guide", "a.mdx"), "---\ntitle: a\n---\n", "utf8")
    fs.mkdirSync(path.join(tmp, "faq")) // temporary empty category
    const items = buildDocsSidebar(tmp, SECTIONS)
    assert.deepEqual(
      items.map((item) => item.label),
      ["产品概览", "使用指南"],
    )
    assert.deepEqual(items[1].items, [{ autogenerate: { directory: "user-guide" } }])
    assert.equal(items[1].translations["en-US"], "User Guide")
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})

test("a link entry is omitted when its page does not exist", () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "pinshuo-sidebar-link-"))
  try {
    const items = buildDocsSidebar(tmp, SECTIONS)
    assert.deepEqual(items, [])
  } finally {
    fs.rmSync(tmp, { recursive: true, force: true })
  }
})
