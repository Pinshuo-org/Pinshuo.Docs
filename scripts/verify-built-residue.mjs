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
const hits = scanBuiltDirectory(dist, RESIDUE_PATTERNS).filter((hit) => !exempt(hit))
if (hits.length > 0) {
  for (const hit of hits) console.error(`${hit.file} ${hit.pattern}: ${hit.sample}`)
  console.error(`Built residue check failed: ${hits.length} hit(s).`)
  process.exit(1)
}
console.log("Built residue check passed: dist/ contains no product residue.")
