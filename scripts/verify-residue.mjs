import path from "node:path"
import { fileURLToPath } from "node:url"
import { scanHardcodedHosts, scanResidue } from "./residue-patterns.mjs"

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..")
const residue = scanResidue(root)
const hosts = scanHardcodedHosts(root)
const hits = [...residue, ...hosts]
if (hits.length > 0) {
  for (const hit of hits) console.error(`${hit.file}:${hit.line} ${hit.pattern}`)
  console.error(`Residue check failed: ${hits.length} hit(s). Only AGENTS.md, LICENSE and NOTICE may match, and only site.config.mjs may name a host.`)
  process.exit(1)
}
console.log("Residue check passed: no product residue and no hard-coded host outside site.config.mjs.")
