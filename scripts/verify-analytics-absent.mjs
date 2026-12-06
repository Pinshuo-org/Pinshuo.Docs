import path from "node:path"
import fs from "node:fs"
import { fileURLToPath } from "node:url"
import { ANALYTICS_PATTERNS, scanBuiltDirectory } from "./residue-patterns.mjs"

// D5: analytics stay disabled. dist/ must hold no measurement ID, tag or analytics library.
const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const dist = path.join(root, "dist")
if (!fs.existsSync(dist)) {
  console.error("dist/ is missing: run the build first.")
  process.exit(1)
}
const hits = scanBuiltDirectory(dist, ANALYTICS_PATTERNS)
if (hits.length > 0) {
  for (const hit of hits) console.error(`${hit.file} ${hit.pattern}: ${hit.sample}`)
  console.error(`Analytics absence check failed: ${hits.length} hit(s).`)
  process.exit(1)
}
console.log("Analytics absence check passed: dist/ contains no measurement ID, tag or analytics library.")
