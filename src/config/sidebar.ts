import { existsSync, readdirSync, statSync } from "node:fs"
import path from "node:path"
import { fileURLToPath } from "node:url"
import { DEMO_URL } from "../../site.config.mjs"

// Sidebar builder for the Pinshuo docs.
// A group appears only when its directory holds at least one page, so an empty category never renders.

const DOCS_CONTENT_ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "../content/docs")
const PAGE_EXTENSIONS = new Set([".md", ".mdx"])

type Translations = Record<string, string>
export type SidebarLink = { label: string; link: string; translations?: Translations }
export type SidebarGroup = { label: string; translations?: Translations; items: [{ autogenerate: { directory: string } }] }
export type SidebarItem = SidebarLink | SidebarGroup

type Section =
  | { kind: "link"; slug: string; label: string; en: string }
  | { kind: "group"; directory: string; label: string; en: string }
  | { kind: "external"; href: string; label: string; en: string }

// Order of the sidebar. Chinese is the baseline label; en-US is the translation.
export const DOCS_SECTIONS: Section[] = [
  { kind: "link", slug: "product-overview", label: "产品概览", en: "Product Overview" },
  { kind: "external", href: DEMO_URL, label: "在线演示", en: "Online Demo" },
  { kind: "link", slug: "download", label: "下载与安装", en: "Download and Install" },
  { kind: "link", slug: "mini-install", label: "拼说mini 安装", en: "Install Pinshuo mini" },
  { kind: "group", directory: "user-guide", label: "使用指南", en: "User Guide" },
  { kind: "group", directory: "compare", label: "对比", en: "Compare" },
  { kind: "group", directory: "architecture", label: "架构", en: "Architecture" },
  { kind: "group", directory: "research", label: "研究", en: "Research" },
  { kind: "group", directory: "decisions", label: "决策记录", en: "Decision Records" },
  { kind: "group", directory: "faq", label: "常见问题", en: "FAQ" },
  { kind: "link", slug: "release-notes", label: "版本更新说明", en: "Release Notes" },
]

function hasPages(directory: string): boolean {
  if (!existsSync(directory) || !statSync(directory).isDirectory()) {
    return false
  }
  return readdirSync(directory, { withFileTypes: true }).some((entry) => {
    if (entry.isFile()) {
      return PAGE_EXTENSIONS.has(path.extname(entry.name)) && !entry.name.startsWith("_")
    }
    return entry.isDirectory() && hasPages(path.join(directory, entry.name))
  })
}

// Builds the sidebar from the given content root. Exported so the test can run it on a fixture.
export function buildDocsSidebar(contentRoot: string = DOCS_CONTENT_ROOT, sections: Section[] = DOCS_SECTIONS): SidebarItem[] {
  const items: SidebarItem[] = []
  for (const section of sections) {
    if (section.kind === "external") {
      items.push({ label: section.label, link: section.href, translations: { "en-US": section.en } })
      continue
    }
    if (section.kind === "link") {
      if (existsSync(path.join(contentRoot, `${section.slug}.mdx`)) || existsSync(path.join(contentRoot, `${section.slug}.md`))) {
        items.push({ label: section.label, link: `/${section.slug}/`, translations: { "en-US": section.en } })
      }
      continue
    }
    if (hasPages(path.join(contentRoot, section.directory))) {
      items.push({
        label: section.label,
        translations: { "en-US": section.en },
        items: [{ autogenerate: { directory: section.directory } }],
      })
    }
  }
  return items
}

export const DOCS_SIDEBAR = buildDocsSidebar()
