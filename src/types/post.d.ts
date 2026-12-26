import type { MarkdownInstance } from "astro";

export interface PostFrontmatter {
  title: string;
  pubDate: string;
  description?: string;
  tags?: string[];
  /** 실험실 글 맨 위에 붙일 체험판. src/components/lab/<이름>.astro */
  demo?: string;
}

export type PostData = MarkdownInstance<PostFrontmatter>;
