import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { xmlEscape } from "../utils/xml";

export const GET: APIRoute = async ({ site }) => {
  const [note, library, lab] = await Promise.all([
    getCollection("note", ({ data }) => data.draft !== true),
    getCollection("library", ({ data }) => data.draft !== true),
    getCollection("lab", ({ data }) => data.draft !== true),
  ]);

  const items = [...note, ...library, ...lab]
    .map(({ id, collection, data }) => ({
      title: data.title,
      description: data.description ?? "",
      url: new URL(`/${collection}/posts/${encodeURI(id)}/`, site).href,
      date: new Date(data.pubDate),
    }))
    .sort((a, b) => b.date.getTime() - a.date.getTime());

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<rss version="2.0" xmlns:atom="http://www.w3.org/2005/Atom">
<channel>
  <title>Taejoon Park</title>
  <link>${site}</link>
  <description>프론트엔드 엔지니어 박태준의 블로그</description>
  <language>ko</language>
  <atom:link href="${new URL("/rss.xml", site)}" rel="self" type="application/rss+xml" />
${items
  .map(
    (item) => `  <item>
    <title>${xmlEscape(item.title)}</title>
    <link>${xmlEscape(item.url)}</link>
    <guid>${xmlEscape(item.url)}</guid>
    <pubDate>${item.date.toUTCString()}</pubDate>
    <description>${xmlEscape(item.description)}</description>
  </item>`,
  )
  .join("\n")}
</channel>
</rss>`;

  return new Response(xml, {
    headers: { "Content-Type": "application/rss+xml; charset=utf-8" },
  });
};
