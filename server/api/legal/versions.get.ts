import { parseLegalSchedule } from "~/utils/legalVersions"
import { publicLegalVersions } from "~/utils/siteNotice"

type SiteSettings = Partial<Record<"legalInstalled" | "legalSchedule" | "newsletterIntro", string>>

/** 모바일 앱이 동의를 기록할 때 쓰는 시행 문서의 날짜. 개인정보 처리 현황은 /legal/status가 따로 준다. */
export default defineEventHandler(async (event) => {
  setHeader(event, "Cache-Control", "no-store")
  const config = useRuntimeConfig()
  const settings = await $fetch<{ success: boolean; result?: SiteSettings }>(`${config.apiBaseInternal}/skin/settings`, { timeout: 2500 })
    .then((response) => (response.success ? response.result : null))
    .catch(() => null)
  // 시행일을 모르면 틀린 날짜로 동의가 남으므로 추측하지 않는다. 앱은 기록만 건너뛴다.
  if (!settings) throw createError({ statusCode: 503, statusMessage: "Policy schedule unavailable" })
  return publicLegalVersions(
    { installed: settings.legalInstalled ?? "", schedule: parseLegalSchedule(settings.legalSchedule) },
    settings.newsletterIntro ?? "",
  )
})
