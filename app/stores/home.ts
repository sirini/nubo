import { defineStore } from "pinia"
import { toast } from "vue-sonner"
import { BOARD_CONFIG, SEARCH, type Search } from "~/types/board"
import { normalizeReactionState } from "~/types/reaction"
import {
  HomeSearchOptions,
  type NotificationItem,
  type HomePostItem,
  type HomePostResult,
  type HomeSidebarGroupResult,
} from "~/types/home"

export const useHomeStore = defineStore("home", () => {
  const {
    loadInitPosts,
    loadInitPostsById,
    loadMorePosts,
    loadInitHomeMenus,
    loadMyNotifications,
    markMyNotificationRead,
    markAllMyNotificationsRead,
  } = useHome()
  const keepSearching = useContinuedSearch()
  let searchMore: AbortController | undefined
  const bunch = ref<number>(20)
  const error = ref<unknown>(null)
  const initialized = ref<boolean>(false)
  const keyword = ref<string>("")
  const menus = ref<HomeSidebarGroupResult[]>([])
  const option = ref<Search>(SEARCH.TITLE as Search)
  const options = ref<Record<string, number>>(HomeSearchOptions)
  const optionLabels = computed(() => {
    const labels: Record<number, string> = {}
    for (const [key, value] of Object.entries(options.value)) {
      labels[value] = key
    }
    return labels
  })
  const isLastPost = ref<boolean>(false)
  // 아직 살펴보지 않은 오래된 글이 있다. continueSearch로 이어서 찾는다.
  const isSearching = ref<boolean>(false)
  const isLanding = ref<boolean>(true)
  const posts = ref<HomePostItem[]>([])
  const sinceUid = ref<number>(0)
  const notifications = ref<NotificationItem[]>([])

  // 내부 유틸: 진입 데이터의 리액션 요약을 정규화해 구 응답에서도 화면이 깨지지 않게 한다
  const withReactionState = (incoming: HomePostItem[] = []) =>
    incoming.map((item) => {
      Object.assign(item, normalizeReactionState(item))
      return item
    })

  // 내부 유틸: 결과 병합
  const mergePosts = (incoming: HomePostItem[] = []) => {
    incoming = withReactionState(incoming)
    if (sinceUid.value === 0) {
      posts.value = incoming
      return
    }
    const map = new Map<number, HomePostItem>(posts.value.map((i) => [i.uid, i]))
    for (const it of incoming) {
      map.set(it.uid, it)
    }
    posts.value = Array.from(map.values())
  }

  // (검색된 or 전체) 게시글들 가져오기
  const getInitLatestPosts = async (opts?: { reset?: boolean }) => {
    const response = await loadInitPosts({
      sinceUid: opts?.reset ? 0 : sinceUid.value,
      bunch: bunch.value,
      option: option.value,
      keyword: keyword.value,
    })

    if (!response || !response.success || !response.result) {
      toast(`❌ 서버로부터 데이터를 가져오지 못했습니다: ${response?.error}`)
      return
    }

    if (opts?.reset) {
      sinceUid.value = 0
      isLastPost.value = false
    }
    mergePosts(response.result ?? [])
    isSearching.value = !!response.searching
    initialized.value = true
  }

  // 다 찾지 못한 검색을 이어서 하기
  const continueSearch = async (signal: AbortSignal) => {
    if (!isSearching.value) return
    const param = { sinceUid: sinceUid.value, bunch: bunch.value, option: option.value, keyword: keyword.value }
    const before = posts.value.length
    await keepSearching(
      () => posts.value.length - (param.sinceUid ? before : 0),
      async () => {
        const response = await loadMorePosts(param, signal)
        if (signal.aborted || !response.success) return false
        mergePosts(response.result)
        isSearching.value = !!response.searching
        return isSearching.value
      },
      signal,
    )
  }

  // 지정된 게시판 ID로 게시글들 가져오기
  const getInitLatestPostsById = async (id: string, limit: number): Promise<HomePostResult> => {
    const result: HomePostResult = { items: [], config: BOARD_CONFIG }
    const response = await loadInitPostsById(id, limit)

    if (!response || !response.success || !response.result) {
      toast(`❌ 서버로부터 데이터를 가져오지 못했습니다: ${response?.error}`)
      return result
    }
    return { ...response.result, items: withReactionState(response.result.items) }
  }

  // 초기 페이지 로드 시 상단 메뉴들 가져오기
  const getInitMenus = async () => {
    const response = await loadInitHomeMenus()
    if (!response || !response.success || !response.result) {
      console.error(`❌ Failed to initialize the menu links`)
      return
    }
    menus.value = response.result
  }

  // (검색된 or 전체) 이전 게시글 더 가져오기
  const loadMore = async () => {
    const last = posts.value.at(-1)?.uid ?? 0
    if (last === sinceUid.value) {
      isLastPost.value = true
      return
    }
    sinceUid.value = last

    const response = await loadMorePosts({
      sinceUid: sinceUid.value,
      bunch: bunch.value,
      option: option.value,
      keyword: keyword.value,
    })
    if (!response || !response.success) {
      toast(`❌ 이전 게시글을 가져오지 못했습니다: ${response?.error}`)
      return
    }
    mergePosts(response.result)
    isSearching.value = !!response.searching
    if (isSearching.value) {
      searchMore?.abort()
      searchMore = new AbortController()
      await continueSearch(searchMore.signal)
    }
    if (posts.value.at(-1)?.uid === last) {
      isLastPost.value = true
      return
    }
    toast(`✅ 이전 게시글들을 가져왔습니다`)
  }

  // 나에게 온 알림 목록 가져오기
  const loadNoti = async (limit: number) => {
    const response = await loadMyNotifications(limit)
    if (!response || !response.success) {
      toast(`❌ 알림 목록을 불러오지 못했습니다: ${response?.error}`)
      return
    }
    notifications.value = response.result
  }

  // 알림을 누르는 즉시 화면에 반영하고, 서버 처리가 실패하면 원래 상태로 되돌립니다.
  const markNotiRead = async (notificationUid: number) => {
    const notification = notifications.value.find((item) => item.uid === notificationUid)
    if (!notification || notification.checked) return true

    notification.checked = true
    try {
      const response = await markMyNotificationRead(notificationUid)
      if (!response.success) throw new Error(response.error)
      return true
    } catch (error) {
      const current = notifications.value.find((item) => item.uid === notificationUid)
      if (current) current.checked = false
      toast(`❌ 알림을 읽음으로 처리하지 못했습니다: ${error}`)
      return false
    }
  }

  // 현재 표시된 미확인 알림을 한 번에 읽음으로 처리합니다.
  const markAllNotiRead = async () => {
    const unreadUids = new Set(
      notifications.value.filter((item) => !item.checked).map((item) => item.uid),
    )
    if (unreadUids.size === 0) return true

    for (const notification of notifications.value) {
      if (unreadUids.has(notification.uid)) notification.checked = true
    }

    try {
      const response = await markAllMyNotificationsRead()
      if (!response.success) throw new Error(response.error)
      return true
    } catch (error) {
      for (const notification of notifications.value) {
        if (unreadUids.has(notification.uid)) notification.checked = false
      }
      toast(`❌ 알림을 모두 읽음으로 처리하지 못했습니다: ${error}`)
      return false
    }
  }

  const clearNotifications = () => {
    notifications.value = []
  }

  // 각종 변수 초기화
  const reset = () => {
    sinceUid.value = 0
    posts.value = []
    error.value = null
    initialized.value = false
  }

  return {
    bunch,
    error,
    initialized,
    keyword,
    menus,
    option,
    options,
    optionLabels,
    isLanding,
    isLastPost,
    isSearching,
    posts,
    sinceUid,
    notifications,

    getInitLatestPosts,
    continueSearch,
    getInitLatestPostsById,
    getInitMenus,
    loadMore,
    loadNoti,
    markNotiRead,
    markAllNotiRead,
    clearNotifications,
    reset,
  }
})
