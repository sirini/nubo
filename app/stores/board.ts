import { defineStore } from "pinia"
import type { LocationQuery } from "vue-router"
import { toast } from "vue-sonner"
import {
  BOARD_LIST_RESULT,
  BOARD_VIEW_RESULT,
  SEARCH,
  type BoardListResult,
  type BoardItem,
  type BoardViewResult,
  type Search,
  type TableOfContent,
  BOARD,
} from "~/types/board"
import type { TradeListResult, TradeViewResult } from "~/types/trade"
import { HomeSearchOptions } from "~/types/home"
import type { Reaction } from "~/types/reaction"
import { normalizeReactionState } from "~/types/reaction"

export const useBoardStore = defineStore("board", () => {
  const { t } = useI18n()
  const config = useRuntimeConfig()
  const {
    loadInitBoardView,
    recordBoardViewHit,
    loadInitBoardList,
    continueBoardList,
    loadMoveTargets,
    movePost,
    reaction,
    download,
    originalImage,
    removePost,
  } = useBoard()
  const trade = useTradeStore()
  const keepSearching = useContinuedSearch()
  const error = ref<unknown>(null)
  const latestLimit = ref<number>(5)
  const isLoading = ref<boolean>(false)
  const isConfirmDialog = ref<boolean>(false)
  const isMovePostDialog = ref<boolean>(false)
  const isLoadingMoveTargets = ref<boolean>(false)
  const isMovingPost = ref<boolean>(false)
  const moveTargets = ref<BoardItem[]>([])
  const moveTargetUid = ref<number>(0)
  const view = ref<BoardViewResult>(BOARD_VIEW_RESULT)
  const list = ref<BoardListResult>(BOARD_LIST_RESULT)
  const imgIdx = ref<number>(0)
  const page = ref<number>(1)
  const option = ref<Search>(SEARCH.TITLE as Search)
  const options = ref<Record<string, number>>(HomeSearchOptions)
  const optionLabels = computed(() => {
    const labels: Record<number, string> = {}
    for (const [key, value] of Object.entries(options.value)) {
      labels[value] = key
    }
    return labels
  })
  const keyword = ref<string>("")
  const readingProgressController = ref<AbortController | null>(null)
  const removeTargetUid = ref<number>(0)
  let isPostLikePending = false

  // 게시글 본문 내용 가져오기
  const getInitView = async (id: string, postUid: number) => {
    const response = await loadInitBoardView({
      id,
      postUid,
      latestLimit: latestLimit.value,
      needUpdateHit: false,
    })

    if (!response || !response.success || !response.result) {
      view.value = BOARD_VIEW_RESULT
      // 없거나 지운 글은 빈 글 대신 404 화면을 보여 주고, 검색엔진도 없는 주소로 알게 한다.
      if (response?.error.includes("post does not belong to this board")) {
        throw createError({ statusCode: 404, statusMessage: "Post not found", fatal: true })
      }
      toast(`❌ 게시글 내용을 가져오지 못했습니다: ${apiErrorText(response?.error, t)}`)
      return false
    }
    if (response.result.config.type === BOARD.TRADE) {
      const result = response.result as TradeViewResult
      trade.setView(result)
    }
    const result = response.result as BoardViewResult
    Object.assign(result.post, normalizeReactionState(result.post))
    view.value = result
    return true
  }

  const recordViewHit = async (id: string, postUid: number) => {
    const response = await recordBoardViewHit(id, postUid)
    return response.success
  }

  // 게시글 목록 가져오기
  const getInitList = async (id: string, query: LocationQuery = {}) => {
    trade.setFilter(query)
    const response = await loadInitBoardList({
      ...trade.filterQuery,
      id,
      option: option.value,
      keyword: keyword.value,
      page: page.value,
    })

    if (!response || !response.success || !response.result) {
      // 권한이 없는 게시판으로 이동했을 때 직전 게시판의 목록이 남지 않게 한다.
      list.value = BOARD_LIST_RESULT
      toast(`❌ 게시글 목록을 가져오지 못했습니다: ${apiErrorText(response?.error, t)}`)
      return
    }
    showList(response.result)
  }

  const showList = (loaded: BoardListResult | TradeListResult) => {
    let normalized: BoardListResult
    if (loaded.config.type === BOARD.TRADE) {
      const result = loaded as TradeListResult
      trade.setList([...result.notices, ...result.posts])
      normalized = {
        ...result,
        notices: result.notices.map((item) => item.post),
        posts: result.posts.map((item) => item.post),
      }
    } else {
      normalized = loaded as BoardListResult
    }
    normalized.notices.map((notice) => {
      notice.title = recoverChars(notice.title)
      notice.writer.name = recoverChars(notice.writer.name)
      Object.assign(notice, normalizeReactionState(notice))
    })
    normalized.posts.map((post) => {
      post.title = recoverChars(post.title)
      post.writer.name = recoverChars(post.writer.name)
      Object.assign(post, normalizeReactionState(post))
    })
    list.value = normalized
  }

  // 다 찾지 못한 검색을 이어서 하기
  const continueSearch = async (id: string, signal: AbortSignal) => {
    if (!list.value.isSearching) return
    const param = { ...trade.filterQuery, id, option: option.value, keyword: keyword.value, page: page.value }
    await keepSearching(
      () => list.value.posts.length,
      async () => {
        const response = await continueBoardList(param, signal)
        if (signal.aborted || !response.success) return false
        showList(response.result)
        return !!response.result.isSearching
      },
      signal,
    )
  }

  // 첨부파일 다운로드하기
  const downloadFile = async (fileUid: number) => {
    try {
      const response = await download(view.value.config.uid, fileUid)
      if (!response || !response.success || !response.result) {
        toast(`❌ 파일을 내려받지 못했습니다: ${response?.error}`)
        return
      }
      const link = document.createElement("a")
      link.href = joinRuntimePath(config.public.apiBase, response.result.path)
      link.download = response.result.name
      link.target = "_blank"
      link.style.display = "none"

      document.body.appendChild(link)
      link.click()
      document.body.removeChild(link)

      toast(`✅ 브라우저 기본 다운로드 폴더를 새로고침 해보세요`)
    } catch (e) {
      toast(`❌ 파일을 내려받지 못했습니다: ${e}`)
    }
  }

  // 스킨에는 실제 저장 경로가 아닌 짧은 수명의 동일 출처 스트리밍 URL만 전달한다.
  const originalImageUrl = async (fileUid: number) => {
    const response = await originalImage(view.value.config.uid, fileUid)
    if (!response?.success || !response.result?.path) {
      throw new Error(response?.error || "원본 이미지를 불러올 수 없습니다")
    }
    return joinRuntimePath(config.public.apiBase, response.result.path)
  }

  // 게시글에 다중 리액션 남기기
  const setPostReaction = async (next: Reaction | null) => {
    const current = view.value?.post
    if (!current || isPostLikePending || current.myReaction === next) return

    try {
      isPostLikePending = true
      const response = await reaction({
        boardUid: view.value.config.uid,
        postUid: view.value.post.uid,
        reaction: next,
      })

      if (!response || !response.success) {
        toast(`❌ 리액션 상태를 변경하지 못했습니다: ${response?.error}`)
        return
      }
      const state = normalizeReactionState(response.result)
      view.value.post.reactions = state.reactions
      view.value.post.myReaction = state.myReaction
      view.value.post.liked = state.myReaction === "like"
      view.value.post.like = state.reactions.like
    } catch (e) {
      toast(`❌ 리액션 상태를 변경하지 못했습니다: ${e}`)
    } finally {
      isPostLikePending = false
    }
  }

  // 게시글 검색하기
  const searchPost = () => {
    const query = trade.filterQuery
    if (keyword.value.length < 2) {
      toast(`⚠️ 검색어는 2글자 이상 입력해주세요`)
      navigateTo({ path: `/board/${list.value.config.id}/page/1`, query })
      return
    }
    navigateTo({
      path: `/board/${list.value.config.id}/search/${
        optionLabels.value[option.value]
      }/${encodeURIComponent(keyword.value)}/1`,
      query,
    })
  }

  // 페이징 URL 생성하기
  const setPagingUrl = (targetPage: number) => {
    const filter = new URLSearchParams(trade.filterQuery).toString()
    const suffix = filter ? `?${filter}` : ""
    if (keyword.value.length > 1) {
      return `/board/${list.value.config.id}/search/${
        optionLabels.value[option.value]
      }/${encodeURIComponent(keyword.value)}/${targetPage}${suffix}`
    }
    return `/board/${list.value.config.id}/page/${targetPage}${suffix}`
  }

  // 본문 속에 헤딩 타이틀로 목차 구성하기
  const makeTableOfContents = () => {
    const results: TableOfContent[] = []
    if (import.meta.server) return results

    const el = document.querySelector(".nubo")
    if (!el) return results

    const headers = el.querySelectorAll("h1, h2, h3")
    headers.forEach((e, i) => {
      if (!e.id) {
        e.id = `nubo-header-${i}`
      }

      results.push({
        id: e.id,
        text: (e as HTMLElement).innerText,
        level: parseInt(e.tagName.replace("H", "")),
      })
    })

    return results
  }

  // 본문 스크롤에 따라서 얼만큼 읽었는지 비율 표시하기
  const updateReadingProgress = (elementId: string) => {
    if (import.meta.server) return

    const el = document.getElementById(elementId)
    if (!el) return

    if (readingProgressController.value) {
      readingProgressController.value.abort()
    }

    readingProgressController.value = new AbortController()
    const { signal } = readingProgressController.value

    el.style.transform = `scaleX(0)`
    el.style.transformOrigin = "left"
    window.addEventListener(
      "scroll",
      () => {
        const winScroll = document.documentElement.scrollTop
        const height = document.documentElement.scrollHeight - document.documentElement.clientHeight
        el.style.transform = `scaleX(${winScroll / height})`
      },
      { signal },
    )
  }

  // 본문 스크롤에 따라서 얼만큼 읽었는지 보는 부분 정리하기
  const clearReadingProgress = () => {
    if (readingProgressController.value) {
      readingProgressController.value.abort()
      readingProgressController.value = null
    }
  }

  // 게시글 삭제하기
  const remove = async (boardUid: number, postUid: number) => {
    try {
      const response = await removePost({ boardUid, postUid })
      if (!response || !response.success) {
        toast(`❌ 게시글을 삭제하지 못했습니다: ${response?.error}`)
        return
      }
      navigateTo(`/board/${view.value.config.id}`)
    } catch (e) {
      toast(`❌ 게시글을 삭제하지 못했습니다: ${e}`)
    }
  }

  // 이동 가능한 게시판을 불러오고 선택창 열기
  const openMovePostDialog = async () => {
    isMovePostDialog.value = true
    isLoadingMoveTargets.value = true
    moveTargets.value = []
    moveTargetUid.value = 0
    try {
      const response = await loadMoveTargets(view.value.config.uid)
      if (!response.success) {
        toast(`❌ 이동할 게시판 목록을 가져오지 못했습니다: ${apiErrorText(response.error, t)}`)
        isMovePostDialog.value = false
        return
      }
      moveTargets.value = response.result
    } catch (e) {
      toast(`❌ 이동할 게시판 목록을 가져오지 못했습니다: ${e}`)
      isMovePostDialog.value = false
    } finally {
      isLoadingMoveTargets.value = false
    }
  }

  // 선택한 게시판으로 게시글 이동하기
  const move = async () => {
    if (moveTargetUid.value < 1 || isMovingPost.value) return

    const target = moveTargets.value.find((board) => board.uid === moveTargetUid.value)
    if (!target) return

    isMovingPost.value = true
    try {
      const response = await movePost({
        boardUid: view.value.config.uid,
        targetBoardUid: target.uid,
        postUid: view.value.post.uid,
      })
      if (!response.success) {
        toast(`❌ 게시글을 이동하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }
      isMovePostDialog.value = false
      toast(`✅ 게시글을 '${recoverChars(target.name)}' 게시판으로 이동했습니다`)
      await navigateTo(`/board/${target.id}/${view.value.post.uid}`)
    } catch (e) {
      toast(`❌ 게시글을 이동하지 못했습니다: ${e}`)
    } finally {
      isMovingPost.value = false
    }
  }

  return {
    error,
    latestLimit,
    isLoading,
    isConfirmDialog,
    isMovePostDialog,
    isLoadingMoveTargets,
    isMovingPost,
    moveTargets,
    moveTargetUid,
    view,
    list,
    imgIdx,
    page,
    option,
    options,
    optionLabels,
    keyword,
    removeTargetUid,

    getInitView,
    recordViewHit,
    getInitList,
    continueSearch,
    downloadFile,
    originalImageUrl,
    setPostReaction,
    searchPost,
    setPagingUrl,
    makeTableOfContents,
    updateReadingProgress,
    clearReadingProgress,
    remove,
    openMovePostDialog,
    move,
  }
})
