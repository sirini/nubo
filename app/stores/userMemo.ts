import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import type { UserMemo } from "~/types/user"

// 다른 회원에게 붙인 메모. 회원 번호로 찾으므로 상대가 이름을 바꿔도 같은 메모가 보인다.
export const useUserMemoStore = defineStore("userMemo", () => {
  const { reqGet, reqPut } = useApi()
  const { t } = useI18n()
  const auth = useAuthStore()
  const memos = ref<UserMemo[]>([])
  const byUser = computed(() => new Map(memos.value.map((memo) => [memo.userUid, memo])))
  const target = ref<{ uid: number; name: string } | null>(null)
  const saving = ref(false)
  let owner = 0

  // 이름이 보이는 자리마다 부르지만 로그인한 회원마다 한 번만 요청한다.
  const load = async () => {
    const uid = auth.user.uid
    if (import.meta.server || uid === owner) return
    owner = uid
    memos.value = []
    if (uid < 1) return
    try {
      const response = await reqGet<Resp<UserMemo[]>>("/auth/user/memos", {})
      if (owner === uid && response.success) memos.value = response.result ?? []
    } catch {
      // 메모를 불러오지 못해도 글을 읽는 데는 지장이 없다. 다음 화면에서 다시 시도한다.
      if (owner === uid) owner = 0
    }
  }

  const save = async (memo: string) => {
    const user = target.value
    if (!user || saving.value) return
    saving.value = true
    try {
      const response = await reqPut<Resp<UserMemo>>("/auth/user/memo", {
        targetUserUid: user.uid,
        memo: memo.trim(),
      })
      if (!response.success) {
        toast.error(apiErrorText(response.error, t))
        return
      }
      const others = memos.value.filter((item) => item.userUid !== user.uid)
      memos.value = response.result.memo ? [response.result, ...others] : others
      target.value = null
      toast.success(t(response.result.memo ? "memo.saved" : "memo.removed"))
    } catch (e) {
      toast.error(apiErrorText(e, t))
    } finally {
      saving.value = false
    }
  }

  return { memos, byUser, target, saving, load, save }
})
