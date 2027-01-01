import type { BoardConfig, BoardListItem, Search } from "~/types/board"

// [게시판 글목록] 화면에서 필요한 변수 & 함수들 정의
export interface NuboListContext {
  notices: ComputedRef<BoardListItem[]>
  posts: ComputedRef<BoardListItem[]>
  userBlackList: ComputedRef<number[]>
  config: ComputedRef<BoardConfig>
  isAdmin: ComputedRef<boolean>
  isLoggedIn: ComputedRef<boolean>
  // 글쓰기 버튼을 보여 줄지. 손님이면 가입해서 바로 쓸 수 있는 곳인지다.
  canWrite: ComputedRef<boolean>
  page: ComputedRef<number>
  pageCount: ComputedRef<number>
  totalPostCount: ComputedRef<number>
  // 목록에서 고른 분류와 순서
  choice: ComputedRef<BoardChoice>
  option: WritableComputedRef<Search>
  keyword: WritableComputedRef<string>
  searchPost: () => void
  setPagingUrl: (targetUrl: number) => string
  // 분류나 순서를 바꾼 첫 쪽의 주소
  choiceUrl: (next: Partial<BoardChoice>) => string
  // 글 주소. 목록으로 돌아올 때 쓸 쪽 번호와 고른 조건을 붙인다.
  postUrl: (postUid: number) => string
}

export const nuboListKey: InjectionKey<NuboListContext> = Symbol("nuboListContext")

// [게시판 글목록] 화면에 필요한 변수 & 함수들 가져오기
export const useNuboListContext = () => {
  const context = inject(nuboListKey)
  if (!context) {
    throw new Error("useNuboListContext must be used within a proper provider")
  }
  return context
}
