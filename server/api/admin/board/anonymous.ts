import { safeProxyRequest } from "~~/server/utils/proxy"

export default defineEventHandler((event) => safeProxyRequest(event, `${useRuntimeConfig().apiBaseInternal}/admin/board/anonymous`))
