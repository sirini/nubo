import { describe, expect, it } from "vitest"
import { articleJsonLd } from "../../app/composables/usePageSeo"
import { buildSitemap, siteOrigin } from "../../server/utils/sitemap"

describe("사이트맵", () => {
  const source = {
    boards: [{ id: "free", modified: 0 }],
    items: [{ slug: "k&b", modified: 1000 }],
    posts: [{ boardId: "news", uid: 7, modified: 1_700_000_000_000 }],
  }

  it("공개 주소와 스킨 화면을 담고 특수 문자를 이스케이프한다", () => {
    const xml = buildSitemap("https://example.com", source, ["/guide?a=1&b=2"])
    expect(xml).toContain("<url><loc>https://example.com/</loc><lastmod>2023-11-14T22:13:20.000Z</lastmod></url>")
    expect(xml).toContain("<url><loc>https://example.com/board/free/page/1</loc></url>")
    expect(xml).toContain("<loc>https://example.com/board/news/7</loc>")
    expect(xml).toContain("<loc>https://example.com/item/k%26b</loc>")
    expect(xml).toContain("<loc>https://example.com/guide?a=1&#38;b=2</loc>")
  })
  it("글이 없어도 유효한 문서를 만든다", () => {
    expect(buildSitemap("https://example.com", { boards: [], posts: [], items: [] })).toContain("<loc>https://example.com/</loc></url>")
  })
  it("하위 경로 설치와 잘못된 도메인을 구분한다", () => {
    expect(siteOrigin("https://example.com/x", "/community/")).toBe("https://example.com/community")
    expect(siteOrigin("https://example.com", "/")).toBe("https://example.com")
    expect(siteOrigin("example", "/")).toBe("")
  })
})

describe("글 구조화 정보", () => {
  const seo = {
    title: "</script><b>제목",
    description: "요약",
    image: "/a.webp",
    path: "/board/news/7",
    type: "article" as const,
    article: { schema: "Article" as const, author: "편집부", published: 1000, modified: 0 },
  }

  it("제목이 script 태그를 닫지 못한다", () => {
    const json = articleJsonLd(seo, "https://example.com/board/news/7", "https://example.com/a.webp", "사이트")
    expect(json).not.toContain("<")
    expect(JSON.parse(json)).toMatchObject({
      "@type": "Article",
      headline: seo.title,
      datePublished: "1970-01-01T00:00:01.000Z",
      author: { name: "편집부" },
    })
    expect(JSON.parse(json)).not.toHaveProperty("dateModified")
  })
  it("글이 아니거나 주소를 모르면 만들지 않는다", () => {
    expect(articleJsonLd({ ...seo, article: undefined }, "https://example.com", "", "사이트")).toBe("")
    expect(articleJsonLd(seo, "", "", "사이트")).toBe("")
  })
})
