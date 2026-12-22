import { AUTH_KEY, REFRESH_KEY, type Resp } from "~/types/common"
import type { UserMyResult } from "~/types/user"
import { trustedRequestPeer } from "../../utils/requestPeer"

export default defineEventHandler(async (event) => {
  const config = useRuntimeConfig()
  const body = await readBody(event)
  // GOAPI는 계정과 접속 주소 조합으로 로그인 실패 횟수를 제한한다.
  const peer = trustedRequestPeer(event)

  const response = await $fetch<Resp<UserMyResult>>("/auth/signin", {
    baseURL: config.apiBaseInternal,
    method: "POST",
    body,
    headers: peer ? { "X-Real-IP": peer } : {},
  })
  if (!response.success) {
    return response
  }

  const accessToken = response.result.token
  const refreshToken = response.result.refresh

  if (accessToken) {
    setCookie(event, AUTH_KEY, accessToken, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * parseInt(config.public.accessHours),
    })
  }

  if (refreshToken) {
    setCookie(event, REFRESH_KEY, refreshToken, {
      httpOnly: true,
      path: "/",
      sameSite: "lax",
      secure: process.env.NODE_ENV === "production",
      maxAge: 60 * 60 * 24 * parseInt(config.public.refreshDays),
    })
  }

  return response
})
