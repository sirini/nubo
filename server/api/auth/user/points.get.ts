import { safeProxyRequest } from "~~/server/utils/proxy"

export default defineEventHandler((event) => {
  const config = useRuntimeConfig()
  const query = getQuery(event)
  const limit = query.limit ? `?limit=${encodeURIComponent(String(query.limit))}` : ""
  return safeProxyRequest(event, `${config.apiBaseInternal}/auth/user/points${limit}`)
})
