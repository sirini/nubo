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

export type ItemKind = {
  uid: number
  name: string
  attributes: string[]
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
