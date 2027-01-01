import type { NuboHomeContext } from "./contexts/home"
import type { HomePostItem } from "~/types/home"
import { SEARCH, type Search } from "~/types/board"
import type { TradeListResult } from "~/types/trade"
import { normalizeReactionState, type Reaction } from "~/types/reaction"
import { toast } from "vue-sonner"

export const useHomeProvider = (): NuboHomeContext => {
  const home = useHomeStore()
  const { menus } = useSiteMenu()
  const auth = useAuthStore()
  const { loadBoardView, loadInitBoardList, loadInitBoardView, reaction } = useBoard()
  const { getBoardConfig } = useEditor()
  const route = useRoute()
  const boardUids = new Map<string, number>()
  const pendingReactions = new Set<string>()

  const resolveBoardUid = async (post: HomePostItem) => {
    let boardUid = boardUids.get(post.id)
    if (boardUid) return boardUid
    const config = await getBoardConfig(post.id)
    if (!config?.success || !config.result?.config.uid) {
      toast(`❌ 게시판 정보를 불러오지 못했습니다: ${config?.error || "알 수 없는 오류"}`)
      return 0
    }
    boardUid = config.result.config.uid
    boardUids.set(post.id, boardUid)
    return boardUid
  }

  // 홈 카드에서도 네 종류를 선택·취소하고 서버가 돌려준 최신 요약으로 상태를 갱신한다.
  const setPostReaction = async (post: HomePostItem, next: Reaction | null) => {
    if (!auth.isLoggedIn) {
      await navigateTo({ path: "/auth/login", query: { redirect: route.fullPath } })
      return
    }
    const postKey = `${post.id}:${post.uid}`
    if (pendingReactions.has(postKey) || post.myReaction === next) return
    pendingReactions.add(postKey)

    try {
      const boardUid = await resolveBoardUid(post)
      if (!boardUid) return
      const response = await reaction({
        boardUid,
        postUid: post.uid,
        reaction: next,
      })
      if (!response?.success || !response.result) {
        toast(`❌ 리액션 상태를 변경하지 못했습니다: ${response?.error || "알 수 없는 오류"}`)
        return
      }
      const state = normalizeReactionState(response.result)
      post.reactions = state.reactions
      post.myReaction = state.myReaction
      post.liked = state.myReaction === "like"
      post.like = state.reactions.like
    } catch {
      toast("❌ 리액션 상태를 변경하지 못했습니다. 잠시 후 다시 시도해 주세요.")
    } finally {
      pendingReactions.delete(postKey)
    }
  }

  return {
    isLoggedIn: computed(() => auth.isLoggedIn),
    isLanding: computed({
      get: () => home.isLanding,
      set: (val: boolean) => (home.isLanding = val),
    }),
    isLastPost: computed(() => home.isLastPost),
    menus,
    posts: computed(() => home.posts),
    option: computed(() => home.option),
    optionLabels: computed(() => home.optionLabels),
    keyword: computed(() => home.keyword),
    loadMorePosts: async () => {
      await home.loadMore()
    },
    reloadPosts: async () => {
      home.isLastPost = false
      await home.getInitLatestPosts({ reset: true })
    },
    setPostReaction,
    getPostsById: async (id: string, limit: number) => home.getInitLatestPostsById(id, limit),
    getPhotoExif: async (id: string, postUid: number) => {
      const param = { id, postUid, latestLimit: 1, needUpdateHit: false }
      // 화면을 처음 그릴 때는 서버에서 읽은 값을 이어 쓰고, 그 뒤(표지를 넘길 때)에는 바로 요청한다.
      const response = getCurrentInstance()
        ? await loadInitBoardView(param)
        : await loadBoardView(param).catch(() => null)
      return (response?.success && response.result?.images[0]?.exif) || null
    },
    getTradesById: async (id: string) => {
      const response = await loadInitBoardList({
        id,
        option: SEARCH.TITLE as Search,
        keyword: "",
        page: 1,
      })
      if (!response?.success || !response.result) return {}
      const { notices, posts } = response.result as TradeListResult
      return Object.fromEntries([...notices, ...posts].map((item) => [item.post.uid, item.trade]))
    },
  }
}
