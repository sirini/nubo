import type { Pair } from "./common"
import type { HomePostItem } from "./home"

// 게시글 여러 개를 한 제품·장소·주제로 모으는 단위
export type ItemLink = {
  uid: number
  slug: string
  name: string
  brand: string
  image: string
}

// 후기를 쓸 때 고르는 질문과 선택지. 종류마다 운영자가 정한다.
export type ItemQuestion = { name: string; options: string[] }

export type ItemKind = {
  uid: number
  name: string
  attributes: string[]
  questions?: ItemQuestion[]
  itemCount: number
}

export type ItemAttribute = { name: string; value: string }

export const ITEM_STATUS = { ACTIVE: 0, REQUESTED: 1, MERGED: 2 } as const
export type ItemStatus = 0 | 1 | 2

export type Item = ItemLink & {
  kind: Pair
  summary: string
  officialUrl: string
  attributes: ItemAttribute[]
  status: ItemStatus
  postCount: number
  modified: number
}

export type ItemListParam = {
  kind?: number
  keyword?: string
  page?: number
  limit?: number
  status?: ItemStatus
}

export type ItemListResult = { total: number; items: Item[] }

export type ItemSection = "talk" | "trade" | "deal"

export type ItemPriceSummary = {
  currency: string
  count: number
  min: number
  avg: number
  max: number
}

export type ItemPhoto = { postUid: number; boardId: string; title: string; path: string }

export type ItemViewResult = {
  item: Item
  counts: Partial<Record<ItemSection, number>>
  used: ItemPriceSummary | null
  deal: ItemPriceSummary | null
  photos: ItemPhoto[]
  // 합쳐진 아이템의 예전 주소로 들어왔을 때 옮겨 갈 주소
  redirect: string
}

export type ItemPostList = HomePostItem[]

export type ItemRequestParam = { kindUid: number; name: string; brand: string; officialUrl: string }

export type ItemSaveParam = ItemRequestParam & {
  uid: number
  summary: string
  image: string
  attributes: ItemAttribute[]
}

// 글 하나에 연결할 수 있는 아이템 수. GOAPI의 제한과 같다.
export const ITEM_LINK_LIMIT = 10

export const ITEM_REVIEW_STATUS = { USING: 0, PAST: 1 } as const
export type ItemReviewStatus = 0 | 1

// 후기 글자 수 제한. GOAPI와 같다.
export const ITEM_REVIEW_TEXT = 500
export const ITEM_REVIEW_DETAIL = 100

export type ItemReviewInput = {
  status: ItemReviewStatus
  // 1~5. 0이면 고르지 않은 상태다.
  satisfaction: number
  // "2026-03" 또는 "2026"
  bought: string
  detail: string
  reason: string
  good: string
  bad: string
  answers: ItemQuestion[]
}

export type ItemReview = ItemReviewInput & {
  uid: number
  item: ItemLink
  kind: Pair
  // 아직 승인되지 않은 아이템이라 나에게만 보인다.
  pending: boolean
  writer: { uid: number; name: string; profile: string }
  created: number
  modified: number
}

export type ItemReviewListParam = {
  itemUid?: number
  userUid?: number
  kind?: number
  question?: string
  answer?: string
  sinceUid?: number
  bunch?: number
}

export type ItemReviewListResult = {
  summary: {
    count: number
    using: number
    rated: number
    average: number
    answers: { question: string; answer: string; count: number }[]
  }
  items: ItemReview[]
}

// 여러 아이템을 견주는 화면에 붙이는 짧은 요약
export type ItemReviewBrief = {
  slug: string
  count: number
  using: number
  average: number
  latest: ItemReview | null
}

export type ItemReviewTarget = ItemLink & { kind: Pair }
