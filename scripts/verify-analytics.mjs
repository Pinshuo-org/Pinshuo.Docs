import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"
import { ANALYTICS_PATTERNS } from "./residue-patterns.mjs"

// D5 as amended: analytics are on by default (Hagilight: PostHog, Google Analytics and 51LA), each only behind the consent popup.
// Every built HTML page must carry one consent descriptor per provider, and no live analytics tag may appear in the page.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")
if (!fs.existsSync(dist)) {
  console.error("dist/ is missing: run the build first.")
  process.exit(1)
}

// The three providers Hagilight loads, each as one consent descriptor per page. Nothing else may be enabled.
const PROVIDERS = ["posthog", "googleAnalytics", "fiftyOneLa"]
// Hagilight leaves Google Analytics off the not-found page by design (PostHog and 51LA stay on it), so a 404 page carries no GA descriptor.
const isNotFoundPage = (relative) => /(^|[\\/])404\.html$/u.test(relative)
const DESCRIPTOR_BLOCK = /<script\b[^>]*data-hagilight-analytics="[^"]+"[^>]*>[\s\S]*?<\/script>/gu
const problems = []
const htmlFiles = []
const walk = (dir) => {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) walk(full)
    else if (entry.name.endsWith(".html")) htmlFiles.push(full)
  }
}
walk(dist)
// Hagilight's bundles contain the loaders as code; they run only when a page carries their descriptor. So the page itself must
// show one descriptor per provider and no live loader tag. The descriptors' own IDs are data, not tags, so they are set aside first.
for (const file of htmlFiles) {
  const html = fs.readFileSync(file, "utf8")
  const relative = path.relative(dist, file)
  for (const provider of PROVIDERS) {
    const count = html.split(`data-hagilight-analytics="${provider}"`).length - 1
    const expected = provider === "googleAnalytics" && isNotFoundPage(relative) ? 0 : 1
    if (count !== expected) problems.push(`${relative}: ${count} ${provider} consent descriptors, expected ${expected}`)
  }
  for (const match of html.matchAll(/data-hagilight-analytics="([^"]+)"/gu)) {
    if (!PROVIDERS.includes(match[1])) problems.push(`${relative}: analytics descriptor for ${match[1]} is not an allowed provider`)
  }
  const markup = html.replace(DESCRIPTOR_BLOCK, "")
  for (const pattern of ANALYTICS_PATTERNS) {
    const found = pattern.regex.exec(markup)
    if (found) problems.push(`${relative} ${pattern.name}: ${found[0]}`)
  }
}

if (problems.length > 0) {
  for (const problem of problems) console.error(problem)
  console.error(`Analytics check failed: ${problems.length} problem(s).`)
  process.exit(1)
}
console.log(`Analytics check passed: ${htmlFiles.length} HTML pages carry the consent descriptors for ${PROVIDERS.join(", ")}; no live analytics tag.`)
