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
    // 어느 기기에서 로그인했는지 회원에게 보여 주려고 접속 프로그램 정보도 함께 보낸다.
    headers: { ...(peer ? { "X-Real-IP": peer } : {}), "user-agent": getHeader(event, "user-agent") ?? "" },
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
