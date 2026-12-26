import { describe, expect, it } from "vitest"
import { articleJsonLd } from "../../app/composables/usePageSeo"
import { breadcrumbJsonLd, jsonLdText, siteInfo, siteJsonLd } from "../../app/utils/siteSeo"
import { buildLlmsText } from "../../server/utils/llms"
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

describe("사이트 소개", () => {
  const config = {
    title: "사이트",
    siteTagline: "사진 커뮤니티",
    siteDescription: "사진을 나눕니다.",
    siteImage: "",
    siteIcon: "",
    siteLinks: "https://blog.example.com, javascript:alert(1)\nhttps://blog.example.com",
    iosAppUrl: "https://apps.example.com/1",
    androidAppUrl: "",
  }
  const site = siteInfo(config)

  it("공식 채널은 https 주소만 한 번씩 담는다", () => {
    expect(site.links).toEqual(["https://blog.example.com", "https://apps.example.com/1"])
  })
  it("사이트 이름과 채널을 구조화 정보로 알린다", () => {
    const [website, organization] = siteJsonLd(site, "https://example.com/", "https://example.com/icon.png", "ko")["@graph"]
    expect(website).toMatchObject({ "@type": "WebSite", name: "사이트", url: "https://example.com/", inLanguage: "ko" })
    expect(organization).toMatchObject({ "@type": "Organization", logo: "https://example.com/icon.png", sameAs: site.links })
  })
  it("위치 정보에 순서를 매기고 태그를 닫지 못하게 한다", () => {
    const text = jsonLdText(breadcrumbJsonLd([{ name: "사이트", url: "https://example.com/" }, { name: "</script>", url: "https://example.com/a" }]))
    expect(text).not.toContain("<")
    expect(JSON.parse(text).itemListElement[1]).toMatchObject({ position: 2, name: "</script>" })
  })
})

describe("AI 안내문", () => {
  const site = siteInfo({ title: "사이트", siteTagline: "", siteDescription: "사진을 나눕니다.", siteImage: "", siteIcon: "", siteLinks: "", iosAppUrl: "", androidAppUrl: "" })
  const posts = Array.from({ length: 7 }, (_, index) => ({ boardId: "free", uid: 9 - index, title: index ? `글 ${index}` : "# [가짜](https://evil.example)\n## 제목", modified: 1_700_000_000_000 }))

  it("소개, 화면, 게시판, 최근 글을 담고 글 제목이 문서 구조를 바꾸지 못한다", () => {
    const text = buildLlmsText(
      "https://example.com",
      site,
      "# 자세한 소개",
      { boards: [{ id: "free", name: "자유 &amp; 질문", info: "이야기", modified: 0 }], posts, items: [] },
      [{ path: "/guide", title: "안내서", text: "처음 온 사람용" }, { path: "/hidden" }],
      "https://example.com/goapi/rss",
    )
    expect(text.startsWith("# 사이트\n\n> 사진을 나눕니다.\n\n자세한 소개\n")).toBe(true)
    expect(text).toContain("- [안내서](https://example.com/guide): 처음 온 사람용")
    expect(text).not.toContain("/hidden")
    expect(text).toContain("- [자유 & 질문](https://example.com/board/free/page/1): 이야기 (RSS https://example.com/goapi/rss/free)")
    expect(text).toContain("- [# 가짜(https://evil.example) ## 제목](https://example.com/board/free/9): 2023-11-14")
    expect(text.match(/\/board\/free\/\d/g)).toHaveLength(5)
    expect(text.match(/^#+ /gm)).toHaveLength(4)
  })
  it("이름을 보내지 않는 옛 GOAPI와도 동작한다", () => {
    const text = buildLlmsText("https://example.com", site, "", { boards: [{ id: "free", modified: 0 }], posts: [{ boardId: "free", uid: 1, modified: 0 }], items: [] }, [], "https://example.com/goapi/rss")
    expect(text).toContain("[free](https://example.com/board/free/page/1)")
    expect(text).not.toContain("최근 글")
  })
})
