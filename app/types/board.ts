import type { BoardRule } from "./boardRule"
import { emptyReactions } from "~/types/reaction"
import type { Poll, PollForm, PostField } from "./extra"
import type { DealForm, DealInfo } from "./deal"
import type { ItemLink } from "./item"
import type { TradeForm } from "./trade"
import type { Pair } from "./common"
import type { Reaction, ReactionCounts } from "~/types/reaction"
import type { UserBasicInfo } from "~/types/user"

// 게시글 작성/수정 실패 리턴값 정의
export const WRITE_RESULT_FAIL = -1

// 게시판 타입 재정의
export type Board = 0 | 1 | 2 | 3 | 4 | 5 | 9

// 게시판 타입 기본값
export const BOARD = {
  DEFAULT: 0,
  GALLERY: 1,
  BLOG: 2,
  WEBZINE: 3,
  TRADE: 4,
  DEAL: 5,
}

// 게시판 내 활동 기본값 정의
export const BOARD_ACTION = {
  LIST: 0,
  PAGING: 1,
  VIEW: 2,
  WRITE: 3,
  MODIFY: 4,
}

// 객체 리터럴을 사용한 게시판 기본값 정의
export const BOARD_PREFIX = {
  [BOARD.DEFAULT]: "Board", // Webzine과 동일하게
  [BOARD.GALLERY]: "Gallery",
  [BOARD.BLOG]: "Blog",
  [BOARD.WEBZINE]: "Board",
  [BOARD.TRADE]: "Trade",
  [BOARD.DEAL]: "Deal",
} as const

// 게시글 작성자 기본값 정의
export const BOARD_WRITER: BoardWriter = {
  uid: 0,
  name: "",
  profile: "",
  signature: "",
}

// 게시글 상태 재정의
export type Status = -1 | 0 | 1 | 2

// 게시글 상태 기본값
export const STATUS = {
  REMOVED: -1,
  NORMAL: 0,
  NOTICE: 1,
  SECRET: 2,
}

// 게시판 첨부파일 구조체 정의
export type BoardAttachment = Pair & {
  size: number
  downloads?: number
}

// 게시글 작성자의 최근 글/댓글에 전달할 게시판 기본 설정값 정의
export type BoardBasicConfig = {
  id: string
  type: Board
  name: string
}

// 파일 기본 구조 정의
export type BoardFile = {
  uid: number
}

// 게시글 이동에 필요한 게시판 목록 타입 정의
export type BoardItem = Pair & {
  id: string
  type: Board
  info: string
}

// 게시판 첨부 이미지 구조체 정의
export type BoardAttachedImage = {
  file: BoardFile
  thumbnail: BoardThumbnail
  exif: BoardExif
  description: string
  // AI가 아니라 사람이 쓴 설명
  written?: boolean
}

// 레벨 타입 정의
export type BoardActionPoint = {
  view: number
  write: number
  comment: number
  download: number
}

// 레벨 타입 기본값 정의
export const BOARD_ACTION_POINT: BoardActionPoint = {
  view: 0,
  write: 0,
  comment: 0,
  download: 0,
}

// 포인트 타입 정의
export type BoardActionLevel = BoardActionPoint & {
  list: number
}

// 포인트 타입 기본값 정의
export const BOARD_ACTION_LEVEL: BoardActionLevel = {
  view: 0,
  write: 0,
  comment: 0,
  download: 0,
  list: 0,
}

// 게시판 일반 설정 불러오기 반환 타입
export type BoardConfig = {
  uid: number
  id: string
  groupUid: number
  admin: {
    group: number
    board: number
  }
  type: Board
  name: string
  info: string
  rowCount: number
  width: number
  useCategory: boolean
  category: Pair[]
  level: BoardActionLevel
  point: BoardActionPoint
  skinKey: string
  // 이전 GOAPI에는 없다.
  anonymous?: boolean
  rule?: BoardRule
  header?: string
  footer?: string
}

// 게시판 일반 설정 불러오기 기본값 정의
export const BOARD_CONFIG: BoardConfig = {
  uid: 0,
  id: "",
  groupUid: 0,
  admin: { group: 0, board: 0 },
  type: BOARD.DEFAULT as Board,
  name: "",
  info: "",
  rowCount: 0,
  width: 1000,
  useCategory: false,
  category: [] as Pair[],
  level: BOARD_ACTION_LEVEL,
  point: BOARD_ACTION_POINT,
  skinKey: "nubo-minimal-board",
}

// 홈화면 게시글 공통 리턴 타입 정의
export type BoardCommonPostItem = {
  uid: number
  title: string
  content: string
  submitted: number
  modified: number
  hit: number
  status: Status
}

// 게시글 목록보기에 추가로 필요한 리턴 타입 정의
// 계약: reactions는 종류별 집계, myReaction은 현재 사용자의 종류(비로그인이면 null)다.
export type BoardCommonListItem = {
  category: Pair
  cover: string
  comment: number
  like: number
  liked: boolean
  reactions: ReactionCounts
  myReaction: Reaction | null
  writer: BoardWriter
}

// EXIF 구조체 정의
export type BoardExif = {
  make: string
  model: string
  aperture: number
  iso: number
  focalLength: number
  exposure: number
  width: number
  height: number
  date: number
}

// 게시글 목록보기용 리턴 타입 정의
// deal은 구매 게시판 글에만, 예전 GOAPI에서는 전혀 오지 않는다.
export type BoardListItem = BoardCommonPostItem & BoardCommonListItem & {
  deal?: DealInfo
  commentsClosed?: boolean
  // 사진이 있는지, 사진이 아닌 첨부 파일이 있는지. 목록에만 온다.
  hasImage?: boolean
  hasFile?: boolean
  // 글쓴이가 적은 요약
  summary?: string
}

// 게시글 목록보기용 기본값 정의
export const BOARD_LIST_ITEM: BoardListItem = {
  uid: 0,
  title: "",
  content: "",
  submitted: 0,
  modified: 0,
  hit: 0,
  status: STATUS.NORMAL as Status,
  category: { uid: 0, name: "" },
  cover: "",
  comment: 0,
  like: 0,
  liked: false,
  reactions: emptyReactions(),
  myReaction: null,
  writer: BOARD_WRITER,
}

// 게시글 목록보기 요청용 파라미터 정의
export type BoardListParam = {
  id: string
  option: Search
  keyword: string
  page: number
  // 중고거래 게시판의 거래 조건 필터
  [filter: string]: string | number | boolean | undefined
}

// 게시글 목록보기 리턴 값 정의
export type BoardListResult = {
  totalPostCount: number
  config: BoardConfig
  notices: BoardListItem[]
  posts: BoardListItem[]
  blackList: number[]
  isAdmin: boolean
  // 아직 살펴보지 않은 오래된 글이 있다. 같은 요청을 다시 보내면 이어서 찾은 결과를 받는다. 이전 GOAPI에는 없다.
  isSearching?: boolean
}

// JWT 사용자의 작품 스튜디오 정렬 방식
export type BoardStudioSort = "recent" | "views" | "likes" | "comments"

// JWT 사용자의 작품 스튜디오 요청 파라미터
export type BoardStudioParam = {
  id: string
  page?: number
  limit?: number
  sort?: BoardStudioSort
}

// JWT 사용자의 작품 스튜디오 누적 성과
export type BoardStudioSummary = {
  postCount: number
  photoCount: number
  viewCount: number
  likeCount: number
  commentCount: number
}

// JWT 사용자의 작품 스튜디오 게시글
export type BoardStudioPostItem = {
  uid: number
  title: string
  cover: string
  submitted: number
  modified: number
  status: Status
  imageCount: number
  hit: number
  like: number
  comment: number
  reactions: ReactionCounts
  myReaction: Reaction | null
}

// JWT 사용자의 작품 스튜디오 반환값
export type BoardStudioResult = {
  summary: BoardStudioSummary
  posts: {
    page: number
    limit: number
    totalCount: number
    hasNext: boolean
    items: BoardStudioPostItem[]
  }
}

// 게시글 목록보기 결과 기본값 정의
export const BOARD_LIST_RESULT: BoardListResult = {
  totalPostCount: 0,
  config: BOARD_CONFIG,
  notices: [],
  posts: [],
  blackList: [],
  isAdmin: false,
}

// 썸네일 크기별 종류 정의
export type BoardThumbnail = {
  large: string
  small: string
}

// 첨부파일 다운로드 결과 정의
export type BoardViewDownloadResult = {
  name: string
  path: string
}

// 권한 확인 후 발급된 짧은 수명의 원본 이미지 스트리밍 경로
export type BoardOriginalImageResult = {
  path: string
}

// 게시글 보기 시 파라미터 정의
export type BoardViewParam = {
  id: string
  postUid: number
  latestLimit: number
  needUpdateHit: boolean
  // 앞뒤 글을 합쳐 이만큼 함께 받는다.
  nearby?: number
}

// 게시글 보기 반환 타입 정의
export type BoardViewResult = {
  config: BoardConfig
  post: BoardListItem
  images: BoardAttachedImage[]
  files: BoardAttachment[]
  tags: Pair[]
  prevPostUid: number
  nextPostUid: number
  writerPosts: BoardWriterLatestPost[]
  writerComments: BoardWriterLatestComment[]
  isAdmin: boolean
  items?: ItemLink[]
  fields?: PostField[]
  poll?: Poll
  // 로그인한 회원이 이 글을 스크랩했는지
  scrapped?: boolean
  // 이 글을 가운데 둔 앞뒤 글. 최신순이고 이전 GOAPI에는 없다.
  nearby?: BoardListItem[]
  // 같은 블로그에서 태그가 겹치는 글
  similar?: SimilarPost[]
}

export type SimilarPost = { uid: number; title: string; cover: string; submitted: number }

// 게시글 보기 반환 기본값 정의
export const BOARD_VIEW_RESULT: BoardViewResult = {
  config: BOARD_CONFIG,
  post: BOARD_LIST_ITEM,
  images: [] as BoardAttachedImage[],
  files: [] as BoardAttachment[],
  tags: [] as Pair[],
  prevPostUid: 0,
  nextPostUid: 0,
  writerPosts: [] as BoardWriterLatestPost[],
  writerComments: [] as BoardWriterLatestComment[],
  isAdmin: false,
}

// 게시글에 좋아요 남기기 시 필요한 파라미터 정의
export type BoardReactionParam = {
  boardUid: number
  postUid: number
  reaction: Reaction | null
}

export type BoardViewLikeParam = {
  boardUid: number
  postUid: number
  liked: boolean
}

// 게시글 이동 파라미터 정의
export type BoardMovePostParam = {
  boardUid: number
  targetBoardUid: number
  postUid: number
}

// 게시글 작성자 타입 정의
export type BoardWriter = UserBasicInfo & {
  signature: string
}

// 글 작성자의 최근 (댓)글 공통 타입 정의
type WriterLatestCommon = {
  board: BoardBasicConfig
  postUid: number
  like: number
  submitted: number
}

// 글 작성자의 최근 댓글 타입 정의
export type BoardWriterLatestComment = WriterLatestCommon & {
  content: string
}

// 글 작성자의 최근 글 타입 정의
export type BoardWriterLatestPost = WriterLatestCommon & {
  comment: number
  title: string
}

// 특정 회원의 최근 (댓)글들 가져오기 결과 타입
export type BoardWriterLatestContent = {
  posts: BoardWriterLatestPost[]
  comments: BoardWriterLatestComment[]
}

// 페이징 이동 방향 타입 정의
export type Paging = -1 | 1

// 페이징 이동 방향 기본값
export const PAGE = {
  PREV: -1,
  NEXT: 1,
}

// 값 3개 (Triple) 타입 정의
export type Triple = Pair & {
  id: string
}

// 검색 옵션 타입 정의
export type Search = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13

// 검색 옵션 기본값
export const SEARCH = {
  TITLE: 0,
  CONTENT: 1,
  WRITER: 2,
  TAG: 3,
  CATEGORY: 4,
  REPORT: {
    TO: 5,
    FROM: 6,
    REQUEST: 7,
    RESPONSE: 8,
  },
  USER: {
    NAME: 9,
    ID: 10,
    LEVEL: 11,
  },
  IMAGEDESC: 12,
  NONE: 13,
  TITLE_CONTENT: 14,
  COMMENT: 15,
}

// 목차 타입 정의
export type TableOfContent = {
  id: string
  text: string
  level: number
}

// 게시글 삭제하기 파라미터
export type RemovePostParam = {
  boardUid: number
  postUid: number
}

// 게시글 임시보관용 타입 정의
export type WriteDraftParam = {
  boardId?: string
  title: string
  content: string
  tags: string[]
  isSecret: boolean
  commentsClosed?: boolean
  isNotice: boolean
  categoryUid: number
  trade?: TradeForm
  deal?: DealForm
  items?: ItemLink[]
  fields?: Record<string, string>
  poll?: PollForm
  summary?: string
  // 본문에 든 사진 가운데 고른 표지. 비어 있으면 알아서 고른다.
  cover?: string
  updatedAt?: number
  // 서버에 둔 임시 저장의 번호. 이어 쓰면 같은 자리에 다시 저장한다.
  savedUid?: number
}

// 게시글 임시보관용 기본값
export const WRITE_DRAFT_PARAM: WriteDraftParam = {
  boardId: "",
  title: "",
  content: "",
  tags: [] as string[],
  isSecret: false,
  isNotice: false,
  categoryUid: 0,
  trade: undefined,
  updatedAt: 0,
}
