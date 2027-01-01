import { toast } from "vue-sonner"
import type { Resp } from "~/types/common"
import type { Photo, PhotoList, PhotoUsage } from "~/types/photo"

const readable = (photo: Photo): Photo => ({ ...photo, name: recoverChars(photo.name), alt: recoverChars(photo.alt) })

/** 내가 올린 사진을 찾고, 고르고, 이름과 대체 글을 적고, 지운다. 고른 차례가 본문에 넣는 차례다. */
export const usePhotoLibrary = () => {
  const { t } = useI18n()
  const { reqGet, reqPatch, reqDelete } = useApi()

  const photos = ref<Photo[]>([])
  const total = ref(0)
  const more = ref(false)
  const loading = ref(false)
  const failed = ref(false)
  const keyword = ref("")
  const picked = ref<Photo[]>([])
  const current = computed(() => picked.value.at(-1))
  // 늦게 온 예전 답이 새로 찾은 목록을 덮지 않게 한다.
  let request = 0

  const load = async (reset = false) => {
    const mine = ++request
    loading.value = true
    failed.value = false
    try {
      const before = reset ? 0 : (photos.value.at(-1)?.uid ?? 0)
      const response = await reqGet<Resp<PhotoList>>("/editor/photos", { before, limit: 24, keyword: keyword.value.trim() })
      if (mine !== request) return
      if (!response.success) throw new Error(response.error)
      const found = response.result.photos.map(readable)
      photos.value = reset ? found : [...photos.value, ...found]
      total.value = response.result.total
      more.value = response.result.more
    } catch {
      if (mine === request) failed.value = true
    } finally {
      if (mine === request) loading.value = false
    }
  }

  const order = (photo: Photo) => picked.value.findIndex(({ uid }) => uid === photo.uid) + 1
  const toggle = (photo: Photo) => {
    picked.value = order(photo) ? picked.value.filter(({ uid }) => uid !== photo.uid) : [...picked.value, photo]
  }

  const saveText = async (photo: Photo, text: { name: string; alt: string }) => {
    const name = text.name.trim()
    const alt = text.alt.trim()
    if (name === photo.name && alt === photo.alt) return true
    const before = { name: photo.name, alt: photo.alt }
    // 적자마자 본문에 넣어도 새 대체 글이 함께 들어가도록 먼저 바꿔 둔다.
    const write = (value: { name: string; alt: string }) => {
      for (const list of [photos, picked]) list.value = list.value.map((item) => (item.uid === photo.uid ? { ...item, ...value } : item))
    }
    write({ name, alt })
    try {
      const response = await reqPatch<Resp<null>>("/editor/photo", { uid: photo.uid, name, alt })
      if (!response.success) throw new Error(apiErrorText(response.error, t))
      return true
    } catch (error) {
      write(before)
      toast(`❌ ${t("photoLibrary.saveFailed")}: ${error instanceof Error ? error.message : error}`)
      return false
    }
  }

  const usage = async (uid: number) => {
    try {
      const response = await reqGet<Resp<PhotoUsage>>("/editor/photo/usage", { uid })
      return response.success ? response.result : null
    } catch {
      return null
    }
  }

  const remove = async (photo: Photo) => {
    try {
      const response = await reqDelete<Resp<null>>("/editor/remove/image", { imageUid: photo.uid })
      if (!response.success) throw new Error(apiErrorText(response.error, t))
      photos.value = photos.value.filter(({ uid }) => uid !== photo.uid)
      picked.value = picked.value.filter(({ uid }) => uid !== photo.uid)
      total.value = Math.max(0, total.value - 1)
      toast(`✅ ${t("photoLibrary.removed")}`)
    } catch (error) {
      toast(`❌ ${t("photoLibrary.removeFailed")}: ${error instanceof Error ? error.message : error}`)
    }
  }

  return { photos, total, more, loading, failed, keyword, picked, current, load, order, toggle, saveText, usage, remove }
}
