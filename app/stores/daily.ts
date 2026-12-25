import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import type { DailyStatus } from "~/types/reward"

// 출석과 오늘의 활동. 상단 메뉴와 프로필이 같은 값을 쓴다.
export const useDailyStore = defineStore("daily", () => {
  const { reqGet, reqPost } = useApi()
  const { t } = useI18n()
  const auth = useAuthStore()
  const { notifyAchievementCheck } = useAchievementInbox()
  const status = ref<DailyStatus | null>(null)
  const saving = ref(false)
  let owner = 0

  const apply = (next: DailyStatus, celebrate: boolean) => {
    const before = status.value
    status.value = next
    if (auth.user.uid > 0) auth.user.point = next.progress.point
    if (!celebrate || !before) return
    if (next.progress.level > before.progress.level) {
      toast.success(t("daily.levelUp", { level: next.progress.level }))
    }
    for (const mission of next.missions) {
      const previous = before.missions.find((item) => item.key === mission.key)
      if (mission.done && mission.point > 0 && previous && !previous.done) {
        toast.success(t("daily.missionDone", { point: mission.point }))
      }
    }
  }

  // 이 기능을 모르는 이전 GOAPI라면 값이 없으므로 화면에 나타나지 않는다.
  const load = async (celebrate = false) => {
    const uid = auth.user.uid
    if (import.meta.server) return
    if (uid !== owner) status.value = null
    owner = uid
    if (uid < 1) return
    try {
      const response = await reqGet<Resp<DailyStatus>>("/auth/user/daily", {})
      if (owner === uid && response.success) apply(response.result, celebrate)
    } catch {
      // 활동 현황을 못 읽어도 글을 읽고 쓰는 데는 지장이 없다.
    }
  }

  const checkIn = async () => {
    if (saving.value) return
    saving.value = true
    try {
      const response = await reqPost<Resp<DailyStatus>>("/auth/user/checkin", {})
      if (!response.success) {
        toast.error(t("daily.checkinFailed"))
        return
      }
      apply(response.result, true)
      if (response.result.awarded > 0) {
        toast.success(t("daily.checkedInToast", { point: response.result.awarded, days: response.result.streak }))
      }
      notifyAchievementCheck()
    } catch {
      toast.error(t("daily.checkinFailed"))
    } finally {
      saving.value = false
    }
  }

  return { status, saving, load, checkIn }
})
