import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"
import { RESIDUE_PATTERNS, scanBuiltDirectory } from "./residue-patterns.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")
if (!fs.existsSync(dist)) {
  console.error("dist/ is missing: run the build first.")
  process.exit(1)
}
// Hagilight's consent bundle names the HagiCode parent domain once, as the cookie domain it shares consent on. That is the
// library's own constant, not site content, so that one string is exempt; every other parent-brand hit still fails.
const exempt = (hit) => hit.pattern === "parent brand site or repository" && /^_astro\/consent\./.test(hit.file) && hit.sample.toLowerCase() === "hagi" + "code.com"
// Hagilight's own markup carries the HagiCode network links (footer link columns, the end-of-article introduction) and its client
// bundles carry the same hosts as constants. That is library output, not site content, so it is set aside before scanning:
// the footer brand block and link columns, the header links, the article-promotion section and Hagilight's promotion and consent bundles. Everything else still fails.
const HAGILIGHT_BLOCKS = [
  /<section\b[^>]*hagilight-(?:article-promotion|brand)\b[\s\S]*?<\/section>/gu,
  /<nav\b[^>]*(?:hagilight-col|hagilight-footer__feeds|header-links)[^>]*>[\s\S]*?<\/nav>/gu,
  // Hagilight's default 404 is a redirect page whose destination is the HagiCode index (see the note on notFoundPage in AGENTS.md).
  /<main\b[^>]*\bdata-hagilight-not-found\b[\s\S]*?<\/main>/gu,
]
const HAGILIGHT_BUNDLES = /^_astro\/(?:consent|PromotoBanner|CookieConsent|random-image)[^/]*\.js$/u
const prepare = (file, text) => {
  if (HAGILIGHT_BUNDLES.test(file)) return ""
  return file.endsWith(".html") ? HAGILIGHT_BLOCKS.reduce((rest, block) => rest.replace(block, ""), text) : text
}
const hits = scanBuiltDirectory(dist, RESIDUE_PATTERNS, prepare).filter((hit) => !exempt(hit))
if (hits.length > 0) {
  for (const hit of hits) console.error(`${hit.file} ${hit.pattern}: ${hit.sample}`)
  console.error(`Built residue check failed: ${hits.length} hit(s).`)
  process.exit(1)
}
console.log("Built residue check passed: dist/ contains no product residue.")
