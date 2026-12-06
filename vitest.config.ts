import path from "node:path"

import { defineConfig } from "vite-plus"

export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    // Memory bound: cap the worker count and give every worker a V8 heap ceiling.
    maxWorkers: 4,
    execArgv: ["--max-old-space-size=2048"],
    include: ["src/**/*.test.ts"],
    environment: "node",
  },
})
