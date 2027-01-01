import {
  type Board,
  BOARD,
  BOARD_CONFIG,
  BOARD_LIST_ITEM,
  type BoardConfig,
  type BoardListItem,
  SEARCH,
  type Search,
} from "~/types/board"
import type { TradeInfo } from "./trade"
import type { UserBasicInfo } from "./user"

export type HomeLang = 0 | 1 | 2
export type HomeNotice = 0 | 1 | 2 | 3 | 4

// 최근 게시글들 최종 리턴 타입 정의
export type HomePostItem = BoardListItem & {
  id: string
  type: Board
  useCategory: boolean
  trade?: TradeInfo
}

// 최근 게시글들 최종 리턴 타입 및 게시판 정보 정의
export type HomePostResult = {
  items: HomePostItem[]
  config: BoardConfig
}

// 최근 게시글들 최종 리턴 기본값
export const BOARD_HOME_POST_ITEM: HomePostItem = {
  ...BOARD_LIST_ITEM,
  id: "",
  type: BOARD.DEFAULT as Board,
  useCategory: false,
}

// 최근 게시글들 최종 리턴 및 게시판 정보 기본값
export const BOARD_HOME_POST_RESULT: HomePostResult = {
  items: [] as HomePostItem[],
  config: BOARD_CONFIG,
}

// 홈 사이드바에 출력할 게시판 목록 형태 정의
export type HomeSidebarBoardResult = {
  id: string
  type: Board
  name: string
  info: string
}

// 홈 사이드바에 출력할 그룹 목록 형태 정의
export type HomeSidebarGroupResult = {
  group: string
  boards: HomeSidebarBoardResult[]
}

// 홈화면 최근 게시글들 가져오는 파라미터 정의
export type HomeLatestPostsParams = {
  sinceUid?: number
  bunch?: number
  option?: Search
  keyword?: string
  [key: string]: string | number | boolean | object | undefined
}

// 홈화면, 게시판에서 검색 옵션 정의
export const HomeSearchOptions = {
  title: SEARCH.TITLE,
  all: SEARCH.TITLE_CONTENT,
  content: SEARCH.CONTENT,
  writer: SEARCH.WRITER,
  tag: SEARCH.TAG,
  imagedesc: SEARCH.IMAGEDESC,
  comment: SEARCH.COMMENT,
}

// 알림 타입 고유값들
export type Noti = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | 13 | 14 | 15 | 16 | 17 | 18 | 19 | 20 | 21
export const NOTI_LIKE_POST: Noti = 0
export const NOTI_LIKE_COMMENT: Noti = 1
export const NOTI_LEAVE_COMMENT: Noti = 2
export const NOTI_REPLY_COMMENT: Noti = 3
export const NOTI_CHAT_MESSAGE: Noti = 4
export const NOTI_TRADE_PRICE: Noti = 5
export const NOTI_TRADE_STATUS: Noti = 6
export const NOTI_TRADE_REQUEST: Noti = 7
export const NOTI_TRADE_CONFIRMED: Noti = 8
export const NOTI_TRADE_REVIEW: Noti = 9
export const NOTI_DEAL_REPORT: Noti = 10
export const NOTI_DEAL_CLOSED: Noti = 11
export const NOTI_DEAL_POPULAR: Noti = 12
export const NOTI_KEYWORD: Noti = 13
export const NOTI_LEVEL_UP: Noti = 14
export const NOTI_REMINDER: Noti = 15
export const NOTI_SPOTLIGHT: Noti = 16
export const NOTI_STICKER_REVIEWED: Noti = 17
export const NOTI_SUGGESTION_NEW: Noti = 18
export const NOTI_SUGGESTION_REVIEWED: Noti = 19
export const NOTI_POST_PUBLISHED: Noti = 20
export const NOTI_PUBLISH_FAILED: Noti = 21

// 알림내용 조회 항목 정의
export type NotificationItem = {
  uid: number
  fromUser: UserBasicInfo
  type: Noti
  id: string
  boardType: Board
  postUid: number
  // 댓글에 관한 알림이면 그 댓글 번호. 이전 GOAPI에는 없다.
  commentUid?: number
  checked: boolean
  timestamp: number
}
