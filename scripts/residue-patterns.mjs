// Shared residue rules for the Pinshuo docs.
// Brand strings are split in the source so that these rules do not match themselves.
import fs from "node:fs"
import path from "node:path"
import { execFileSync } from "node:child_process"

export const RESIDUE_PATTERNS = [
  // Names of the sibling documentation sites this repository's structure was taken from.
  { name: "sibling product name (first)", regex: new RegExp("Mod" + "Sift", "i") },
  { name: "sibling product name (second)", regex: new RegExp("Super" + "Ducky", "i") },
  { name: "sibling product name (zh)", regex: new RegExp("超级" + "丫丫") },
  // The parent brand domain is allowed only as this site's own subdomain (pinshuo.hagicode.com), the product's web demo
  // (pinshuo-demo.hagicode.com), and as the PostHog proxy host (t.hagicode.com) that Hagilight's PostHog loader calls.
  { name: "parent brand site or repository", regex: new RegExp("(?<!pinshuo\\.|pinshuo-demo\\.|t\\.)hagi" + "code\\.com|hagi" + "code-org|(?:sd|mod" + "sift)\\." + "hagi" + "code", "i") },
]

// Analytics markers that must be absent from the built site (D5 as amended: only PostHog, through Hagilight's consent gate).
export const ANALYTICS_PATTERNS = [
  { name: "Google tag manager script", regex: /googletagmanager\.com/i },
  { name: "gtag call", regex: /\bgtag\s*\(/ },
  { name: "Google Analytics measurement ID", regex: /\bG-[A-Z0-9]{8,12}\b/ },
  { name: "51LA script", regex: /\b51\.la\b/i },
]

// Files that may carry the residue words legitimately (structure source and attribution).
export const RESIDUE_EXEMPT_FILES = new Set(["AGENTS.md", "LICENSE", "NOTICE"])

// The only file that may hard-code a host (D4).
export const SITE_CONFIG_FILE = "site.config.mjs"
// Registry-neutrality tooling and its tests name registry hosts on purpose; XML namespaces and the Astro docs link are not hosts.
export const HOST_EXEMPT_FILES = /^scripts\/check-registry-neutrality/

const TEXT_EXTENSIONS = new Set([".md", ".mdx", ".mjs", ".js", ".cjs", ".ts", ".tsx", ".astro", ".css", ".json", ".jsonc", ".yml", ".yaml", ".svg", ".txt", ".xml", ".html", ".ico"])

export function listTrackedFiles(root) {
  try {
    const out = execFileSync("git", ["ls-files", "--cached", "--others", "--exclude-standard", "-z"], { cwd: root, encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
    return out.split("\0").filter(Boolean)
  } catch {
    return walk(root, root)
  }
}

function walk(root, dir) {
  const files = []
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    if (["node_modules", "dist", ".git", ".astro"].includes(entry.name)) continue
    const full = path.join(dir, entry.name)
    if (entry.isDirectory()) files.push(...walk(root, full))
    else files.push(path.relative(root, full))
  }
  return files
}

export function isTextFile(relativePath) {
  return TEXT_EXTENSIONS.has(path.extname(relativePath).toLowerCase()) || path.basename(relativePath) === "CNAME"
}

// Scans text files under the given root and returns [{file, line, pattern}] for each residue hit.
export function scanResidue(root, files = listTrackedFiles(root), patterns = RESIDUE_PATTERNS) {
  const hits = []
  for (const file of files) {
    if (RESIDUE_EXEMPT_FILES.has(path.basename(file)) || !isTextFile(file)) continue
    const full = path.join(root, file)
    if (!fs.existsSync(full)) continue
    const lines = fs.readFileSync(full, "utf8").split("\n")
    lines.forEach((line, index) => {
      for (const pattern of patterns) {
        if (pattern.regex.test(line)) hits.push({ file, line: index + 1, pattern: pattern.name })
      }
    })
  }
  return hits
}

// Hard-coded host check (D4): only site.config.mjs may name a host in source files.
export function scanHardcodedHosts(root, files = listTrackedFiles(root)) {
  const hostRegex = /https?:\/\/(?!www\.w3\.org\/|astro\.build\/)[a-z0-9-]+(\.[a-z0-9-]+)+/i
  const hits = []
  for (const file of files) {
    if (file === SITE_CONFIG_FILE || HOST_EXEMPT_FILES.test(file)) continue
    if (!/^(src|scripts|tests|public)\//.test(file) && file !== "astro.config.mjs") continue
    if (!isTextFile(file)) continue
    const full = path.join(root, file)
    if (!fs.existsSync(full)) continue
    fs.readFileSync(full, "utf8").split("\n").forEach((line, index) => {
      if (hostRegex.test(line)) hits.push({ file, line: index + 1, pattern: "hard-coded host" })
    })
  }
  return hits
}

// Analytics absence check over the built site (D5).
// `prepare(relativeFile, text)` may return the text to scan (for example with library-owned markup removed).
export function scanBuiltDirectory(distDir, patterns, prepare = (_file, text) => text) {
  const hits = []
  const walkDist = (dir) => {
    for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
      const full = path.join(dir, entry.name)
      if (entry.isDirectory()) walkDist(full)
      else if (/\.(html|js|mjs|css|json|xml|txt|svg)$/.test(entry.name)) {
        const text = prepare(path.relative(distDir, full), fs.readFileSync(full, "utf8"))
        for (const pattern of patterns) {
          const match = pattern.regex.exec(text)
          if (match) hits.push({ file: path.relative(distDir, full), pattern: pattern.name, sample: match[0] })
        }
      }
    }
  }
  walkDist(distDir)
  return hits
}
