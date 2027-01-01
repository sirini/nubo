import { safeProxyRequest } from "~~/server/utils/proxy"

export default defineEventHandler((event) =>
  safeProxyRequest(event, `${useRuntimeConfig().apiBaseInternal}/home/page/${encodeURIComponent(getRouterParam(event, "slug") ?? "")}`),
)
