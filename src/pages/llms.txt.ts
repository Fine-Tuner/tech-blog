import type { APIRoute } from "astro";
import type { PostData } from "../types/post";
import { getMetaDescription, sortByNewest } from "../utils/posts";

export const GET: APIRoute = async ({ site }) => {
  const toList = async (posts: PostData[]) =>
    (
      await Promise.all(
        sortByNewest(posts).map(
          async (post) =>
            `- [${post.frontmatter.title}](${new URL(`${post.url}/`, site)}): ${await getMetaDescription(post)}`,
        ),
      )
    ).join("\n");

  const note = Object.values(
    import.meta.glob<PostData>("./note/posts/*.md", {
      eager: true,
    }),
  );
  const library = Object.values(
    import.meta.glob<PostData>("./library/posts/*.md", {
      eager: true,
    }),
  );
  const lab = Object.values(
    import.meta.glob<PostData>("./lab/posts/*.md", {
      eager: true,
    }),
  );

  const body = `# Taejoon Park (박태준)

> 토스에서 일하는 프론트엔드 엔지니어 박태준의 블로그. React, 웹 성능, 에러 처리, 사용자 경험과 일하며 느낀 점을 한국어로 기록합니다.

## 서재: 깊이 있게 정리한 기술 글

${await toList(library)}

## 수첩: 짧은 생각과 회고

${await toList(note)}

## 실험실: 직접 만져볼 수 있는 작은 실험

${await toList(lab)}
`;

  return new Response(body, {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
