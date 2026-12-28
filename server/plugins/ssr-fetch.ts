import { resolvePublicApiBase } from "~/utils/runtimePath"
import { refreshPageSession } from "../utils/proxy"
import { directFetch } from "../utils/ssrFetch"

// 화면을 그리는 요청에 GOAPI를 바로 읽는 함수를 달아 둔다. 화면 쪽에서는 useSsrFetch()로 쓴다.
export default defineNitroPlugin((nitroApp) => {
  nitroApp.hooks.hook("request", (event) => {
    if (event.method !== "GET") return
    const config = useRuntimeConfig()
    const localBase = resolvePublicApiBase(config.app.baseURL, config.public.apiBase)
    if (event.path.startsWith(`${localBase}/`)) return
    event.context.directFetch = directFetch(event, localBase, config.apiBaseInternal, refreshPageSession)
  })
})
