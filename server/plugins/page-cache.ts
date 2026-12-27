import { pageCache, type PageCacheContext } from "../utils/pageCache"

// 미들웨어가 저장해도 된다고 표시한 화면만 보관한다.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("render:response", (response, { event }) => {
    const context = event.context.pageCache as PageCacheContext | undefined
    if (!context) return
    const status = response.statusCode ?? event.node.res.statusCode
    const headers = (response.headers ?? {}) as Record<string, string | undefined>
    // 덜 찾은 검색 화면은 저장하지 않는다. 쿠키를 심는 응답은 그 방문자만의 것이므로 남에게 보내지 않는다.
    if (event.context.unfinishedPage || status !== 200 || typeof response.body !== "string" || event.node.res.getHeader("set-cookie") || headers["set-cookie"]) {
      context.finish()
      return
    }
    context.storing = true
    pageCache
      .store(context.key, context.version, response.body, headers["content-type"] || "text/html;charset=utf-8")
      .then(context.finish, () => context.finish())
  })
})
