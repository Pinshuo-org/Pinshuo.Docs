import { defineConfig } from "astro/config"
import starlight from "@astrojs/starlight"
import sitemap from "@astrojs/sitemap"
import mdx from "@astrojs/mdx"
import rehypeExternalLinks from "rehype-external-links"

import hagilight from "@hagicode/hagilight-starlight"
import starlightBlog from "./src/integrations/starlight-blog-no-tags/index.mjs"
import { DOCS_SIDEBAR } from "./src/config/sidebar.ts"
import { BLOG_UI_TRANSLATIONS, DOCS_LOCALE_RESOURCES, DOCS_LOCALES } from "./src/i18n/generated/docs-locale-resources.mjs"
import { SITE_BASE, SITE_URL } from "./site.config.mjs"

const DEFAULT_DOCS_UI = DOCS_LOCALE_RESOURCES["zh-CN"].starlight

// https://astro.build/config
// Head, Footer, Header, PageTitle, MarkdownContent and the theme picker all come from @hagicode/hagilight-starlight with its defaults:
// SEO, RSS, analytics behind consent, content-width toggle, AI disclosures (see AGENTS.md).
export default defineConfig({
  site: SITE_URL,
  base: SITE_BASE,
  build: {
    inlineStylesheets: "never",
  },
  markdown: {
    syntaxHighlight: {
      type: "shiki",
      excludeLangs: ["math"],
    },
    rehypePlugins: [
      [
        rehypeExternalLinks,
        {
          target: "_blank",
          rel: ["noopener", "noreferrer"],
        },
      ],
    ],
  },
  vite: {
    resolve: {
      alias: {
        "@": new URL("./src", import.meta.url).pathname,
      },
    },
  },
  integrations: [
    starlight({
      title: DEFAULT_DOCS_UI.site.title,
      description: DEFAULT_DOCS_UI.site.description,
      favicon: "/favicon.svg",
      // Pinshuo logo: a jigsaw speech bubble, pinyin (p) on one half and voice (waveform) on the other.
      logo: { src: "./src/assets/logo.svg", alt: "Pinshuo" },
      defaultLocale: "root",
      locales: Object.fromEntries(
        Object.entries(DOCS_LOCALES).map(([routeLocale, locale]) => [routeLocale, { label: locale.label, lang: locale.lang }]),
      ),
      sidebar: DOCS_SIDEBAR,
      customCss: ["./src/styles/starlight-override.css"],
      plugins: [
        hagilight({
          links: { siteId: "pinshuo-docs", siteUrl: SITE_URL },
          // Default share image for every page; the homepage and any page without its own seo.image use it.
          seo: { image: "/og.jpg" },
        }),
        starlightBlog({
          // Every locale is listed explicitly, because the blog falls back to zh-CN for a missing key.
          title: {
            "zh-CN": "博客",
            "en-US": "Blog",
          },
        }),
        {
          name: "pinshuo-blog-i18n",
          hooks: {
            "i18n:setup": ({ injectTranslations }) => {
              // Blog UI strings come from src/i18n/locales (generated), so the starlight-blog keys resolve in both locales.
              injectTranslations(BLOG_UI_TRANSLATIONS)
            },
            "config:setup": () => {},
          },
        },
      ],
    }),
    mdx(),
    sitemap(),
  ],
  scopedStyleStrategy: "where",
})
