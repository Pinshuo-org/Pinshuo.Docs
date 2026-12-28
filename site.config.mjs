// The one place that holds the site domain and the project links (verify:residue allows hosts only here).
// Served by the Cloudflare Worker `pinshuo-docs` on this custom domain (see AGENTS.md, deployment status).
export const SITE_URL = "https://pinshuo.hagicode.com"
export const SITE_BASE = "/"

// The product repository: source and issues. Pages import these instead of writing the address.
export const REPO_URL = "https://github.com/Pinshuo-org/pinshuo"
export const RELEASES_URL = "https://github.com/Pinshuo-org/pinshuo/releases"
// The full version's one-command install script, attached to every release (see deploy/pinshuo-install.sh in the product repository).
export const INSTALL_SCRIPT_URL = "https://github.com/Pinshuo-org/pinshuo/releases/latest/download/pinshuo-install.sh"
// The macOS counterpart: starts the Gateway and Wanxiang containers through Docker Desktop, OrbStack or Podman (deploy/macos/pinshuo-install.sh in the product repository).
export const MACOS_INSTALL_SCRIPT_URL = "https://github.com/Pinshuo-org/pinshuo/releases/latest/download/pinshuo-install-macos.sh"
export const ISSUES_URL = "https://github.com/Pinshuo-org/pinshuo/issues"
export const DOCS_REPO_URL = "https://github.com/Pinshuo-org/Pinshuo.Docs"

// The browser demo (repository pinshuo-demo). Pages link to `/`, `/records/` and `/?tour=<id>`.
export const DEMO_URL = "https://pinshuo-demo.hagicode.com"

// The trimmed-down edition, pinshuo-mini: its own repository, releases and signed APT repository (see the mini-install page).
export const MINI_REPO_URL = "https://github.com/Pinshuo-org/pinshuo-mini"
export const MINI_RELEASES_URL = "https://github.com/Pinshuo-org/pinshuo-mini/releases"
export const MINI_APT_URL = "https://pinshuo-org.github.io/pinshuo-mini"
export const MINI_ISSUES_URL = "https://github.com/Pinshuo-org/pinshuo-mini/issues"
// The one-command install script attached to every release; "latest" always points at the newest published one.
export const MINI_SCRIPT_URL = "https://github.com/Pinshuo-org/pinshuo-mini/releases/latest/download/pinshuo-mini.sh"

// Upstream data the trimmed-down edition ships (Rime schema Wanxiang Pinyin); the comparison pages link to it.
export const WANXIANG_REPO_URL = "https://github.com/amzxyz/rime_wanxiang"

// The current official releases. Home page and install pages read these, so a release means editing here only.
// Both are the numbers on the product repositories' latest GitHub release (`vX.Y.Z` without the "v").
export const FULL_VERSION = "0.14.1"
export const MINI_VERSION = "0.5.2"
