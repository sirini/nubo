import type { SignupStatus } from "~/types/auth"
import { returnPath } from "~/utils/returnPath"

/** 소셜 로그인을 시작하는 주소를 만든다. redirect는 로그인한 뒤 돌아올 이 사이트의 화면이다. */
export const useSocialLoginUrls = () => {
  const { domain, goapiBase } = useRuntimeConfig().public
  return (redirect: unknown) => {
    const path = returnPath(redirect)
    const url = (provider: string) =>
      `${domain}/${goapiBase}/auth/${provider}/request${path ? `?redirect=${encodeURIComponent(path)}` : ""}`
    return { google: url("google"), naver: url("naver"), kakao: url("kakao") }
  }
}

/** 이 사이트의 가입 방식과 켜 둔 소셜 로그인. 여러 곳에서 불러도 한 번만 묻는다. */
export const useSignupStatus = () => {
  const status = useState<SignupStatus | null>("signup-status", () => null)
  const { getSignupStatus } = useAuth()
  const load = async () => {
    if (status.value) return status.value
    try {
      const response = await getSignupStatus()
      if (response.success) status.value = response.result
    } catch {
      // 알 수 없으면 화면은 모든 방법을 보여 준다.
    }
    return status.value
  }
  return { status, load }
}
