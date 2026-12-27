import { gunzipSync } from "node:zlib"
import { describe, expect, it } from "vitest"
import { PAGE_LIFETIME, PageCache, pageCacheKey, type PageRequest } from "../../server/utils/pageCache"
import { AUTH_KEY, REFRESH_KEY, VISIT_KEY } from "../../app/types/common"

const request = (over: Partial<PageRequest> = {}): PageRequest => ({
  method: "GET", host: "example.com", url: "/board/free", baseURL: "/", cookies: {}, ...over,
})
const key = (over: Partial<PageRequest> = {}) => pageCacheKey(request(over), "ko")

describe("비회원 화면 저장 조건", () => {
  it("로그인 정보가 있으면 값이 비어 있어도 저장하지 않는다", () => {
    expect(key()).toBeTruthy()
    expect(key({ cookies: { [AUTH_KEY]: "token" } })).toBeUndefined()
    expect(key({ cookies: { [REFRESH_KEY]: "token" } })).toBeUndefined()
    expect(key({ cookies: { [AUTH_KEY]: "" } })).toBeUndefined()
    expect(key({ authorization: "Bearer x" })).toBeUndefined()
  })

  it("화면이 아닌 주소와 개인 화면은 저장하지 않는다", () => {
    for (const url of ["/api/board/list", "/goapi/x", "/admin", "/admin/boards", "/auth/login", "/user/3", "/_nuxt/a.js",
      "/upload/a", "/board/free/write", "/board/free/3/edit", "/sitemap.xml", "/ready", "/health?x=1"]) {
      expect(key({ url }), url).toBeUndefined()
    }
    for (const url of ["/", "/board/free/page/2", "/board/free/12", "/item/leica-m11", "/terms", "/administrator-guide"]) {
      expect(key({ url }), url).toBeTruthy()
    }
    expect(key({ method: "POST" })).toBeUndefined()
  })

  it("하위 경로에 설치한 사이트에서도 같은 규칙을 쓴다", () => {
    expect(key({ baseURL: "/nubo/", url: "/nubo/board/free" })).toBeTruthy()
    expect(key({ baseURL: "/nubo/", url: "/nubo/admin" })).toBeUndefined()
    expect(key({ baseURL: "/nubo/", url: "/other" })).toBeUndefined()
  })

  it("언어, 주소, 스킨이 읽을 수 있는 쿠키가 다르면 따로 저장한다", () => {
    expect(key({ acceptLanguage: "en-US,en" })).not.toBe(key({ acceptLanguage: "ko-KR" }))
    expect(key({ acceptLanguage: "en-US", cookies: { "nubo-locale": "ko" } })).toBe(key())
    expect(key({ host: "other.com" })).not.toBe(key())
    expect(key({ url: "/board/free?a=1" })).not.toBe(key())
    expect(key({ cookies: { "nubo-folio-wall": "dark" } })).not.toBe(key())
    expect(key({ cookies: { "my-skin": "1" } })).not.toBe(key())
    expect(key({ cookies: { [VISIT_KEY]: "2026-12-27", _ga_X1: "GS1.1" } })).toBe(key())
  })
})

describe("화면 저장소", () => {
  it("내용 번호가 바뀌거나 오래되면 다시 그린다", async () => {
    const cache = new PageCache(1024 * 1024)
    const page = await cache.store("a", "v1", "<p>안녕</p>", "text/html")
    expect(gunzipSync(page.gzipped).toString()).toBe("<p>안녕</p>")
    expect(cache.get("a", "v1")).toBe(page)
    expect(cache.get("a", "v1", page.created + PAGE_LIFETIME + 1)).toBeUndefined()
    await cache.store("a", "v1", "<p>안녕</p>", "text/html")
    expect(cache.get("a", "v2")).toBeUndefined()
    expect(cache.get("a", "v1")).toBeUndefined()
  })

  it("정한 용량을 넘지 않고 오래 쓰지 않은 화면부터 버린다", async () => {
    const cache = new PageCache(2000)
    for (const name of ["a", "b", "c", "d"]) await cache.store(name, "v", name, "text/html")
    expect(cache.get("a", "v")).toBeTruthy()
    await cache.store("e", "v", "e", "text/html")
    await cache.store("f", "v", "f", "text/html")
    await cache.store("g", "v", "g", "text/html")
    expect(cache.get("b", "v")).toBeUndefined()
    expect(cache.get("g", "v")).toBeTruthy()
  })

  it("같은 화면을 동시에 요청하면 한 번만 그리고 실패해도 기다리는 요청을 풀어 준다", async () => {
    const cache = new PageCache(1024 * 1024)
    const finish = cache.start("a", "v1")
    const waiting = cache.waiting("a", "v1")
    expect(cache.waiting("a", "v2")).toBeUndefined()
    finish()
    await expect(waiting).resolves.toBeUndefined()
    expect(cache.waiting("a", "v1")).toBeUndefined()
  })
})
