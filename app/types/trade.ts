import type { BoardListItem, BoardListResult, BoardViewResult, BoardWriter } from "./board"
import type { EditorLoadPostResult, EditorModifyParam, EditorWriteParam } from "./editor"
import type { HomePostItem } from "./home"

export type TradePriceType = 0 | 1 | 2
export type TradeProductCondition = 0 | 1 | 2 | 3 | 4
export type TradeShippingType = 0 | 1 | 2
export type TradeStatus = 0 | 1 | 2 | 3

export const TRADE_PRICE = { FIXED: 0, NEGOTIABLE: 1, FREE: 2 } as const
export const TRADE_CONDITION = { UNOPENED: 0, LIKE_NEW: 1, USED: 2, WORN: 3, DAMAGED: 4 } as const
export const TRADE_SHIPPING = { PARCEL: 0, MEETUP: 1, BOTH: 2 } as const
export const TRADE_STATUS = { AVAILABLE: 0, RESERVED: 1, SOLD: 2, WITHDRAWN: 3 } as const

export type TradeInfo = {
  uid: number
  brand: string
  price: number
  priceType: TradePriceType
  currency: string
  productCondition: TradeProductCondition
  location: string
  shippingType: TradeShippingType
  status: TradeStatus
  completed: number
}

export type TradeForm = Omit<TradeInfo, "uid" | "status" | "completed">
export type TradeListItem = { post: BoardListItem; trade: TradeInfo }
export type TradeListResult = Omit<BoardListResult, "notices" | "posts"> & {
  notices: TradeListItem[]
  posts: TradeListItem[]
}
export type TradeWatchState = { count: number; mine: boolean }

// 거래 후기 평가: 1 아쉬워요, 2 좋아요, 3 최고예요
export type TradeRating = 1 | 2 | 3
export type TradeReview = {
  uid: number
  rating: TradeRating
  content: string
  created: number
  writer: BoardWriter
  fromSeller: boolean
}
export type TradeReputation = {
  completed: number
  ratings: [number, number, number]
  reviews?: TradeReview[]
}

export const TRADE_CONTRACT = { REQUESTED: 0, CONFIRMED: 1 } as const
export type TradeContract = {
  uid: number
  postUid: number
  sellerUid: number
  buyerUid: number
  status: 0 | 1
  created: number
  confirmed: number
  partner: BoardWriter
  title: string
  boardId: string
  reviewDeadline: number
  canReview: boolean
  myReview: TradeReview | null
  partnerReview: TradeReview | null
}
export type TradePartner = { user: BoardWriter; lastChat: number; askedHere: boolean }
export type TradeMineResult = { contracts: TradeContract[]; watching: HomePostItem[] }

// watch·seller·contract는 예전 GOAPI에서 오지 않을 수 있다.
export type TradeViewResult = BoardViewResult & {
  trade: TradeInfo
  watch?: TradeWatchState
  seller?: TradeReputation
  contract?: TradeContract
}

export type TradeSort = "" | "priceAsc" | "priceDesc"
export type TradeFilter = {
  open: boolean
  minPrice: number | null
  maxPrice: number | null
  condition: TradeProductCondition | null
  shipping: TradeShippingType | null
  location: string
  sort: TradeSort
}
export type TradeLoadResult = { board: EditorLoadPostResult; trade: TradeInfo }
export type TradeWriteParam = EditorWriteParam & TradeForm
export type TradeModifyParam = EditorModifyParam & TradeForm
