import type { MarkdownInstance } from "astro";

export interface PostFrontmatter {
  title: string;
  pubDate: string;
  description?: string;
  tags?: string[];
}

export type PostData = MarkdownInstance<PostFrontmatter>;
