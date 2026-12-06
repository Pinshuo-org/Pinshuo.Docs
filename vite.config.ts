import { defineConfig } from "vite-plus"

export default defineConfig({
  fmt: {
    semi: false,
    printWidth: 200,
    ignorePatterns: ["**/*.md", "**/*.mdx", "**/*.json", "**/*.jsonc", "**/*.toml", "**/*.yaml", "**/*.yml", "**/*.html", "pnpm-lock.yaml", "src/i18n/generated/**"],
  },
  lint: {
    jsPlugins: [{ name: "vite-plus", specifier: "vite-plus/oxlint-plugin" }],
    rules: { "vite-plus/prefer-vite-plus-imports": "error" },
    // typeCheck is off: the built-in type checker reports TS2307/TS7006/TS2339 inside src/integrations/starlight-blog-no-tags,
    // which tsc excludes and which pass without it. typeAware stays on.
    options: { typeAware: true },
  },
})
