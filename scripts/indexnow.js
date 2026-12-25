// 새 글을 배포한 뒤 실행하면 Bing, 네이버 등 IndexNow 참여 검색엔진에 알린다.
// pnpm indexnow            사이트맵의 모든 주소
// pnpm indexnow <주소...>   지정한 주소만
const HOST = "taejoon.vercel.app";
const KEY = "ef583fa6c861eccd04c805bdfff61971";

const args = process.argv.slice(2);
const urlList = args.length
  ? args
  : [
      ...(await (await fetch(`https://${HOST}/sitemap.xml`)).text()).matchAll(
        /<loc>(.*?)<\/loc>/g,
      ),
    ].map(([, url]) => url);

const response = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({
    host: HOST,
    key: KEY,
    keyLocation: `https://${HOST}/${KEY}.txt`,
    urlList,
  }),
});

console.log(`${urlList.length}개 주소 전송: ${response.status}`);
if (!response.ok) {
  console.error(await response.text());
  process.exit(1);
}
