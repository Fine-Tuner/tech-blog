import type { PostData } from "../types/post";

/** 읽는 데 걸리는 시간 (분당 약 200단어) */
export const getReadingTime = async (post: PostData): Promise<string> => {
  const html = await post.compiledContent();
  const text = html.replace(/<[^>]*>/g, " ").trim();
  const words = text ? text.split(/\s+/).length : 0;
  return `${Math.max(1, Math.ceil(words / 200))}분`;
};

export const sortByNewest = (posts: PostData[]): PostData[] =>
  [...posts].sort(
    (a, b) =>
      new Date(b.frontmatter.pubDate).getTime() -
      new Date(a.frontmatter.pubDate).getTime(),
  );

/** '/path', '/path/', '/path/index.html'을 같은 경로로 취급 */
export const normalizePath = (url = ""): string =>
  url.replace(/\/index\.html$/, "/").replace(/\/+$/, "");

/** 2026-12-25 -> 2026.12.25 */
export const formatDate = (pubDate: string): string =>
  new Date(pubDate).toISOString().slice(0, 10).replaceAll("-", ".");

const DESCRIPTION_LENGTH = 150;

/** 검색 결과에 보일 설명. 글에 적은 설명이 짧으면 본문 앞부분으로 채운다. */
export const getMetaDescription = async (post: PostData): Promise<string> => {
  const written = post.frontmatter.description?.trim() ?? "";
  if (written.length >= 60) return written;

  const html = await post.compiledContent();
  const body = html
    .replace(/<(figure|pre|table|h[1-6])\b[\s\S]*?<\/\1>/g, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&#x([\da-f]+);/gi, (_, hex) =>
      String.fromCodePoint(parseInt(hex, 16)),
    )
    .replace(/&#(\d+);/g, (_, code) => String.fromCodePoint(Number(code)))
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&amp;/g, "&")
    .replace(/\s+/g, " ")
    .trim();

  const separator = /[.?!]$/.test(written) ? " " : ". ";
  const full = written ? `${written}${separator}${body}` : body;
  return full.length > DESCRIPTION_LENGTH
    ? `${full.slice(0, DESCRIPTION_LENGTH).trimEnd()}…`
    : full;
};
