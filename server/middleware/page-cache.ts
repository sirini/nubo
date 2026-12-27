import type { H3Event } from "h3"
import { contentChanges } from "../utils/contentVersion"
import { pageCache, pageCacheKey, type CachedPage, type PageCacheContext } from "../utils/pageCache"
import { recordPageVisit } from "../utils/pageVisit"
import { DEFAULT_LOCALE, matchSupportedLocale } from "~/locales"

const send = (event: H3Event, page: CachedPage) => {
  setHeader(event, "content-type", page.contentType)
  // 로그인하면 같은 주소에서 다른 화면이 나오므로 브라우저는 늘 새 화면인지 물어야 한다.
  setHeader(event, "cache-control", "private, no-cache")
  setHeader(event, "vary", "Cookie, Accept-Language, Accept-Encoding")
  setHeader(event, "etag", page.etag)
  void recordPageVisit(event)
  if (getHeader(event, "if-none-match")?.replace(/^W\//, "") === page.etag) {
    setResponseStatus(event, 304)
    return ""
  }
  setHeader(event, "content-encoding", "gzip")
  return page.gzipped
}

export default defineEventHandler(async (event) => {
  // 압축을 받지 않는 드문 요청은 저장한 화면을 쓰지 않고 그대로 그린다.
  if (!pageCache.enabled || !getHeader(event, "accept-encoding")?.includes("gzip")) return
  const config = useRuntimeConfig()
  const key = pageCacheKey(
    {
      method: event.method,
      host: getHeader(event, "host") || "",
      url: event.path,
      baseURL: config.app.baseURL || "/",
      cookies: parseCookies(event),
      acceptLanguage: getHeader(event, "accept-language"),
      authorization: getHeader(event, "authorization"),
    },
    matchSupportedLocale(String(config.public.defaultLocale || "")) ?? DEFAULT_LOCALE,
  )
  if (!key) return
  const changes = await contentChanges(config.apiBaseInternal)
  if (!changes) return
  const base = (config.app.baseURL || "/").replace(/\/$/, "")
  const version = changes.versionOf((event.path.split("?")[0] || "/").slice(base.length) || "/")

  const cached = pageCache.get(key, version) ?? (await pageCache.waiting(key, version))
  if (cached) return send(event, cached)

  const finish = pageCache.start(key, version)
  const context: PageCacheContext = { key, version, finish, storing: false }
  event.context.pageCache = context
  // 화면을 저장하지 못한 채 끝나도(오류, 이동, 연결 끊김) 기다리는 요청을 풀어 준다.
  // 응답은 압축이 끝나기 전에 닫힐 수 있으므로, 저장 중이면 저장이 끝난 뒤에 풀리게 둔다.
  event.node.res.once("close", () => {
    if (!context.storing) finish()
  })
})
