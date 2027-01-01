import { toast } from "vue-sonner"

const STORAGE = "nubo-anonymous-keys"

// 익명 글을 고치고 지우는 열쇠. 서버는 누구의 열쇠인지 모르므로 이 브라우저에서 잃으면 되찾을 수 없다.
export const useAnonymousKeyStore = defineStore("anonymousKey", () => {
  const { t } = useI18n()
  const keys = ref<AnonymousKeys>({})

  // 다른 탭에서 쓴 글의 열쇠를 덮어쓰지 않도록 저장하기 전에도 다시 읽는다.
  const load = () => {
    if (import.meta.server) return
    try {
      keys.value = { ...keys.value, ...readAnonymousKeys(localStorage.getItem(STORAGE)) }
    } catch {
      // 저장소를 막은 브라우저에서는 이 화면을 닫을 때까지만 기억한다.
    }
  }

  const save = () => {
    try {
      localStorage.setItem(STORAGE, JSON.stringify(keys.value))
    } catch {
      toast.warning(t("anonymous.keyLost"))
    }
  }

  const keyOf = (postUid: number) => {
    load()
    return keys.value[postUid]?.key
  }

  /** 글이나 댓글을 쓴 열쇠를 기억한다. 댓글 번호가 없으면 글이다. */
  const remember = (postUid: number, key: string, commentUid = 0) => {
    load()
    const saved = keys.value[postUid] ?? { key, post: false, comments: [] }
    keys.value[postUid] = commentUid
      ? { ...saved, comments: [...saved.comments, commentUid] }
      : { ...saved, post: true }
    save()
  }

  const forget = (postUid: number) => {
    load()
    if (!keys.value[postUid]) return
    const { [String(postUid)]: _, ...rest } = keys.value
    keys.value = rest
    save()
  }

  const ownsPost = (postUid: number) => keys.value[postUid]?.post === true
  const ownsComment = (postUid: number, commentUid: number) => keys.value[postUid]?.comments.includes(commentUid) === true

  return { keys, load, keyOf, remember, forget, ownsPost, ownsComment }
})
