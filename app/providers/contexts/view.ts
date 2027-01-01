import type { BoardConfig, BoardItem, BoardViewResult, TableOfContent } from "~/types/board"
import type { CommentResult } from "~/types/comment"
import type { Reaction } from "~/types/reaction"

// [게시판 글보기] 화면에서 필요한 변수 & 함수들 정의
export interface NuboViewContext {
  view: ComputedRef<BoardViewResult>
  config: ComputedRef<BoardConfig>
  // 목록으로 돌아갈 주소. 글을 열 때의 쪽 번호와 고른 조건을 되살린다.
  listUrl: ComputedRef<string>
  comments: ComputedRef<CommentResult[]>
  hasMoreComments: ComputedRef<boolean>
  isLoadingComments: ComputedRef<boolean>
  loadMoreComments: () => Promise<boolean>
  // 그 댓글이 나올 때까지 불러온다. 없으면 false다.
  findComment: (commentUid: number) => Promise<boolean>
  isAdmin: ComputedRef<boolean>
  isConfirmRemoveCommentDialog: WritableComputedRef<boolean>
  isConfirmRemovePostDialog: WritableComputedRef<boolean>
  isMovePostDialog: WritableComputedRef<boolean>
  isLoadingMoveTargets: ComputedRef<boolean>
  isMovingPost: ComputedRef<boolean>
  moveTargets: ComputedRef<BoardItem[]>
  moveTargetUid: WritableComputedRef<number>
  isLoggedIn: ComputedRef<boolean>
  // 글쓰기 버튼을 보여 줄지. 손님이면 가입해서 바로 쓸 수 있는 곳인지다.
  canWrite: ComputedRef<boolean>
  isWriter: ComputedRef<boolean>
  // 관리자도 다른 사람의 익명 글은 고칠 수 없다.
  canEditPost: ComputedRef<boolean>
  imgIdx: WritableComputedRef<number>
  content: ComputedRef<string>
  commentTarget: ComputedRef<{ reply: number; remove: number; modify: number }>
  commentSecret: WritableComputedRef<boolean>
  // 이 댓글을 내가 썼는지, 고치거나 지울 수 있는지
  commentRights: (comment: CommentResult) => { own: boolean; modify: boolean; remove: boolean }
  setCommentReaction: (commentUid: number, reaction: Reaction | null) => Promise<void>
  confirmRemoveComment: (commentUid: number) => void
  confirmRemovePost: (postUid: number) => void
  openMovePostDialog: () => Promise<void>
  removeComment: () => Promise<boolean>
  setModifyComment: (commentUid: number, content: string) => void
  setReplyComment: (commentUid: number, content: string) => void
  cancelCommentTarget: () => void
  writeNewComment: () => Promise<boolean>
  writeReplyComment: () => Promise<boolean>
  modifyExistComment: () => Promise<boolean>
  downloadFile: (fileUid: number) => Promise<void>
  originalImageUrl: (fileUid: number) => Promise<string>
  setPostReaction: (reaction: Reaction | null) => Promise<void>
  makeTableOfContents: () => TableOfContent[]
  updateReadingProgress: (element: string) => void
  clearReadingProgress: () => void
  remove: (boardUid: number, postUid: number) => void
  move: () => Promise<void>
}

export const nuboViewKey: InjectionKey<NuboViewContext> = Symbol("nuboViewContext")

// [게시판 글보기] 화면에 필요한 변수 & 함수들 가져오기
export const useNuboViewContext = () => {
  const context = inject(nuboViewKey)
  if (!context) {
    throw new Error("useNuboViewContext must be used within a proper provider")
  }
  return context
}
