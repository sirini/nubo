import { createError, getRouterParam } from "h3"
import { safeProxyRequest } from "~~/server/utils/proxy"

const ACTIONS = ["list", "save", "remove", "users", "user"]

export default defineEventHandler((event) => {
  const action = getRouterParam(event, "action") ?? ""
  if (!ACTIONS.includes(action)) throw createError({ statusCode: 404 })
  return safeProxyRequest(event, `${useRuntimeConfig().apiBaseInternal}/admin/member-group/${action}`)
})
