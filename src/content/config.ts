import { defineCollection, z } from "astro:content";
import { glob } from "astro/loaders";

const commonSchema = z.object({
  title: z.string(),
  pubDate: z.union([z.string(), z.date()]),
  description: z.string().optional(),
  tags: z.array(z.string()).optional(),
  draft: z.boolean().optional(),
});

const note = defineCollection({
  loader: glob({ base: "./src/pages/note/posts", pattern: "**/*.md" }),
  schema: commonSchema,
});

const library = defineCollection({
  loader: glob({ base: "./src/pages/library/posts", pattern: "**/*.md" }),
  schema: commonSchema,
});

const lab = defineCollection({
  loader: glob({ base: "./src/pages/lab/posts", pattern: "**/*.md" }),
  schema: commonSchema.extend({ demo: z.string().optional() }),
});

export const collections = { note, library, lab };
