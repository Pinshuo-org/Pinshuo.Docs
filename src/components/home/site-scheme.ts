// The phone-width theme buttons on the homepage (Home.astro, .ph-mobile-bar). Starlight hides its own theme picker below 50rem,
// so these write the same stored choice Starlight uses ("starlight-theme": "light", "dark", or empty for "follow the system").
// Starlight's ThemeProvider and ThemeSelect scripts read that key on every page and keep following the system.

type Choice = "auto" | "light" | "dark"
type Provider = { updatePickers?: (theme: string) => void }

const KEY = "starlight-theme"

function storedChoice(): Choice {
  try {
    const value = localStorage.getItem(KEY)
    return value === "light" || value === "dark" ? value : "auto"
  } catch {
    return "auto"
  }
}

function setChoice(choice: Choice) {
  try {
    localStorage.setItem(KEY, choice === "auto" ? "" : choice)
  } catch {
    // Private modes can refuse storage; the choice still applies to this page.
  }
  const systemLight = matchMedia("(prefers-color-scheme: light)").matches
  document.documentElement.dataset.theme = choice === "auto" ? (systemLight ? "light" : "dark") : choice
  ;(window as unknown as { StarlightThemeProvider?: Provider }).StarlightThemeProvider?.updatePickers?.(choice)
}

export function initSiteScheme(bar: HTMLElement) {
  const buttons = [...bar.querySelectorAll<HTMLButtonElement>("[data-site-scheme]")]
  const mark = (choice: Choice) => buttons.forEach((b) => b.setAttribute("aria-pressed", String(b.dataset.siteScheme === choice)))
  mark(storedChoice())
  buttons.forEach((b) =>
    b.addEventListener("click", () => {
      const choice = b.dataset.siteScheme as Choice
      setChoice(choice)
      mark(choice)
    }),
  )
}
