import { safeProxyRequest, sessionExpired } from "~~/server/utils/proxy"
import { AUTH_KEY, REFRESH_KEY } from "~/types/common"

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  // 로그인 정보가 없는 방문자는 GOAPI에 물을 필요 없이 비회원이다.
  if (!getCookie(event, AUTH_KEY) && !getCookie(event, REFRESH_KEY)) return sessionExpired(event)
  const searchString = getRequestURL(event).search

  return safeProxyRequest(event, `${config.apiBaseInternal}/auth/load${searchString}`)
})
