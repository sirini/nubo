import type { BoardAttachment, BoardConfig, BoardListItem } from "./board"
import type { Pair } from "./common"
import type { DealForm } from "./deal"
import type { BoardField, Poll, PollParam, PostField } from "./extra"
import type { ItemLink } from "./item"

export type EditorProfile = "post" | "comment"

// 새글작성에 필요한 파라미터들 정의
export type EditorWriteParam = {
  boardUid: number
  categoryUid: number
  content: string
  files: File[]
  isNotice: boolean
  isSecret: boolean
  // 댓글을 닫을지
  commentsClosed: boolean
  title: string
  tags: string[]
  // 글에 연결한 아이템. 보내지 않으면 서버가 기존 연결을 유지한다.
  itemUids?: number[]
  deal?: DealForm
  // 게시판이 정한 추가 입력 항목의 값. 보내지 않으면 서버가 그대로 둔다.
  fields?: Record<string, string>
  poll?: PollParam
}

// 기존글 수정에 필요한 파라미터들 정의
export type EditorModifyParam = EditorWriteParam & {
  postUid: number
}

// 에디터에서 헤딩 타입 정의
export type EditorHeadings = 1 | 2 | 3 | 4

// 글수정 시 미리 업로드한 이미지의 미리보기 타입
export type EditorPreviewAttachedImage = {
  fileUid: number
  isPopOver: boolean
  thumbnail: string
}

// 글작성/수정에서 첨부파일들 선택 시 이미지의 미리보기 타입
export type EditorSelectedImage = {
  file: File
  url: string
}

// 첨부된 파일을 삭제 시 해당 파일에 대한 정보 보관 타입
export type EditorRemoveAttached = {
  fileUid: number
  index: number
}

// 태그 자동완성 결과 타입 정의
export type EditorTagItem = Pair & {
  count: number
}

// 에디터에서 게시판 설정 및 카테고리 불러오기 결과 타입 정의
export type EditorConfigResult = {
  config: BoardConfig
  isAdmin: boolean
  categories: Pair[]
  // 제휴 링크를 올릴 수 있는 최소 레벨
  affiliateMinLevel?: number
  /** 새 글을 쓸 수 없는 까닭. 쓸 수 있으면 없다. */
  writeDenied?: string
  fields?: BoardField[]
  // 새 글을 쓸 때 미리 채워 두는 내용
  template?: string
}

// 게시글에 삽입한 이미지 목록 반환 타입 정의
export type EditorInsertImageResult = {
  images: Pair[]
  maxImageUid: number
  totalImageCount: number
}

// 게시글 수정 시 가져오는 정보들 반환 타입 정의
export type EditorLoadPostResult = {
  post: BoardListItem
  files: BoardAttachment[]
  tags: Pair[]
  items?: ItemLink[]
  fields?: PostField[]
  poll?: Poll
}
