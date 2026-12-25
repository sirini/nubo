import { safeProxyRequest } from "~~/server/utils/proxy"

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const uid = encodeURIComponent(getRouterParam(event, "uid") ?? "")
  return safeProxyRequest(event, `${config.apiBaseInternal}/admin/user/withdrawn/${uid}`)
})
