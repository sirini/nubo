import type { BoardExif, Search } from "~/types/board"
import type { Reaction } from "~/types/reaction"
import type { HomePostItem, HomePostResult, HomeSidebarGroupResult } from "~/types/home"
import type { TradeInfo } from "~/types/trade"

// [홈] 화면에서 필요한 변수 & 함수들 정의
export interface NuboHomeContext {
  isLoggedIn: ComputedRef<boolean>
  isLanding: WritableComputedRef<boolean>
  isLastPost: ComputedRef<boolean>
  menus: ComputedRef<HomeSidebarGroupResult[]>
  posts: ComputedRef<HomePostItem[]>
  option: ComputedRef<Search>
  optionLabels: ComputedRef<Record<number, string>>
  keyword: ComputedRef<string>
  loadMorePosts: () => Promise<void>
  reloadPosts: () => Promise<void>
  setPostReaction: (post: HomePostItem, reaction: Reaction | null) => Promise<void>
  getPostsById: (id: string, limit: number) => Promise<HomePostResult>
  // 사진 글 첫 장의 촬영 정보. 조회수는 올리지 않으며, 읽을 수 없으면 null이다.
  getPhotoExif: (id: string, postUid: number) => Promise<BoardExif | null>
  // 거래 게시판 첫 페이지의 가격·상태를 글 번호로 찾을 수 있게 돌려준다.
  getTradesById: (id: string) => Promise<Record<number, TradeInfo>>
}

export const nuboHomeKey: InjectionKey<NuboHomeContext> = Symbol("nuboHomeContext")

// [홈] 화면에 필요한 변수 & 함수들 가져오기
export const useNuboHomeContext = () => {
  const context = inject(nuboHomeKey)
  if (!context) {
    throw new Error("useNuboHomeContext must be used within a proper provider")
  }
  return context
}
