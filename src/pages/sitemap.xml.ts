import type { APIRoute } from "astro";
import { getCollection } from "astro:content";
import { xmlEscape } from "../utils/xml";

export const GET: APIRoute = async ({ site }) => {
  const base = site?.origin ?? "https://taejoon.vercel.app";

  const [note, library, lab] = await Promise.all([
    getCollection("note", ({ data }) => data.draft !== true),
    getCollection("library", ({ data }) => data.draft !== true),
    getCollection("lab", ({ data }) => data.draft !== true),
  ]);

  const staticPages = [
    `${base}/`,
    `${base}/library/`,
    `${base}/note/`,
    `${base}/lab/`,
  ];

  const entries: { url: string; priority: number; lastmod?: string }[] = [
    ...staticPages.map((url) => ({ url, priority: 0.8 })),
    ...note.map((e) => ({
      url: `${base}/note/posts/${encodeURI(e.id)}/`,
      priority: 0.7,
      lastmod: new Date(e.data.pubDate as any).toISOString(),
    })),
    ...library.map((e) => ({
      url: `${base}/library/posts/${encodeURI(e.id)}/`,
      priority: 0.7,
      lastmod: new Date(e.data.pubDate as any).toISOString(),
    })),
    ...lab.map((e) => ({
      url: `${base}/lab/posts/${encodeURI(e.id)}/`,
      priority: 0.7,
      lastmod: new Date(e.data.pubDate as any).toISOString(),
    })),
  ];

  const xml = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (p) => `  <url>
    <loc>${xmlEscape(p.url)}</loc>${p.lastmod ? `\n    <lastmod>${p.lastmod}</lastmod>` : ""}
    <changefreq>weekly</changefreq>
    <priority>${p.priority.toFixed(1)}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>`;

  return new Response(xml, {
    headers: {
      "Content-Type": "application/xml; charset=utf-8",
      "Cache-Control": "public, max-age=3600",
    },
  });
};
