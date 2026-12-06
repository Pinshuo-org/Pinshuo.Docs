import type { APIRoute } from "astro"
import { SITE_URL } from "../../site.config.mjs"

// robots.txt reads the placeholder domain from site.config.mjs (D4); no host is written here.
export const GET: APIRoute = () =>
  new Response(["User-agent: *", "Allow: /", `Sitemap: ${new URL("sitemap-index.xml", SITE_URL).href}`, ""].join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  })
