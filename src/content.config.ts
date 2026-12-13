import { defineCollection } from "astro:content"
import { glob } from "astro/loaders"
import { docsSchema } from "@astrojs/starlight/schema"
import { blogSchema } from "starlight-blog/schema"
import { hagilightSchema } from "@hagicode/hagilight-starlight/schema"

// Authored content lives directly under src/content/docs: zh-CN at the root, en-US under en-US/.
export const collections = {
  docs: defineCollection({
    loader: glob({
      base: "./src/content/docs",
      pattern: "**/[^_]*.{md,mdx}",
      // Keep the directory case: the default slugger turns en-US into en-us and routes the pages twice.
      generateId: ({ entry }) => entry.replace(/\.[^./]+$/u, "").replace(/\/index$/u, ""),
    }),
    schema: docsSchema({
      extend: (context) => blogSchema(context).merge(hagilightSchema),
    }),
  }),
}
