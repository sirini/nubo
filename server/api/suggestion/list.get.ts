import { safeProxyRequest } from "~~/server/utils/proxy"

export default defineEventHandler((event) => safeProxyRequest(event, `${useRuntimeConfig().apiBaseInternal}/suggestion/list${getRequestURL(event).search}`))
