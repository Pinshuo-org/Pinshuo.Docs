// The one place that holds the site domain and the project links (verify:residue allows hosts only here).
// Served by the Cloudflare Worker `pinshuo-docs` on this custom domain (see AGENTS.md, deployment status).
export const SITE_URL = "https://pinshuo.hagicode.com"
export const SITE_BASE = "/"

// The product repository: source and issues. Pages import these instead of writing the address.
export const REPO_URL = "https://github.com/Pinshuo-org/pinshuo"
export const RELEASES_URL = "https://github.com/Pinshuo-org/pinshuo/releases"
export const ISSUES_URL = "https://github.com/Pinshuo-org/pinshuo/issues"
export const DOCS_REPO_URL = "https://github.com/Pinshuo-org/Pinshuo.Docs"
