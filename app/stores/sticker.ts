import { toast } from "vue-sonner"
import type { Sticker, StickerMineResult, StickerPack } from "~/types/sticker"

const HIDDEN_KEY = "nubo-stickers-hidden"
const RECENT_KEY = "nubo-stickers-recent"
const RECENT_LIMIT = 15

const read = <T>(key: string, fallback: T): T => {
  try {
    return (JSON.parse(localStorage.getItem(key) ?? "null") as T) ?? fallback
  } catch {
    return fallback
  }
}
const save = (key: string, value: unknown) => {
  try {
    localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // 저장 공간을 쓸 수 없는 브라우저에서는 이번 화면에서만 유지한다.
  }
}

// 댓글에 쓰는 내 이모티콘. 댓글 입력 화면마다 같은 값을 쓴다.
export const useStickerStore = defineStore("sticker", () => {
  const { t } = useI18n()
  const auth = useAuthStore()
  const { acquirePack, loadMyPacks } = useSticker()
  const mine = ref<StickerMineResult | null>(null)
  const selected = ref<Sticker | null>(null)
  const hidden = ref(false)
  const recentUids = ref<number[]>([])
  const saving = ref(false)
  let owner = 0

  const enabled = computed(() => mine.value?.enabled ?? false)
  const packs = computed(() => mine.value?.owned ?? [])
  // 내려간 묶음의 이모티콘은 최근 목록에서도 빠진다.
  const recent = computed(() => {
    const all = new Map(packs.value.flatMap((pack) => pack.stickers).map((sticker) => [sticker.uid, sticker]))
    return recentUids.value.flatMap((uid) => all.get(uid) ?? [])
  })

  const load = async (force = false) => {
    if (import.meta.server) return
    const uid = auth.user.uid
    if (uid !== owner) {
      mine.value = null
      selected.value = null
    }
    if (uid < 1 || (mine.value && !force)) return
    owner = uid
    hidden.value = read<boolean>(HIDDEN_KEY, false)
    const stored = read<unknown>(RECENT_KEY, [])
    recentUids.value = Array.isArray(stored) ? stored.filter((item): item is number => typeof item === "number") : []
    try {
      const response = await loadMyPacks()
      if (owner === uid && response.success) mine.value = response.result
    } catch {
      // 이모티콘을 모르는 이전 GOAPI에서는 단추를 보여 주지 않는다.
    }
  }

  const pick = (sticker: Sticker) => {
    selected.value = sticker
    recentUids.value = [sticker.uid, ...recentUids.value.filter((uid) => uid !== sticker.uid)].slice(0, RECENT_LIMIT)
    save(RECENT_KEY, recentUids.value)
  }
  const clear = () => (selected.value = null)
  const setHidden = (value: boolean) => {
    hidden.value = value
    save(HIDDEN_KEY, value)
  }

  const acquire = async (pack: StickerPack) => {
    if (saving.value) return false
    saving.value = true
    try {
      const response = await acquirePack(pack.uid)
      if (!response.success) {
        toast.error(apiErrorText(response.error, t))
        return false
      }
      if (response.result && mine.value) auth.user.point -= mine.value.price
      toast.success(t("sticker.acquired", { name: recoverChars(pack.name) }))
      await load(true)
      return true
    } catch (e) {
      toast.error(apiErrorText(e, t))
      return false
    } finally {
      saving.value = false
    }
  }

  return { mine, enabled, packs, recent, selected, hidden, saving, load, pick, clear, setHidden, acquire }
})
