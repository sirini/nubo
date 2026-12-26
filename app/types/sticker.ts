import type { UserBasicInfo } from "./user"

export const STICKER_STATUS = { PENDING: 0, APPROVED: 1, REJECTED: 2, REMOVED: 3 } as const
export type StickerStatus = 0 | 1 | 2 | 3

// GOAPI와 같은 한도. 올리기 전에 알려 주기 위한 값이며 실제 검사는 서버가 한다.
export const STICKER_MIN_COUNT = 3
export const STICKER_MAX_COUNT = 40
export const STICKER_MAX_BYTES = 2 * 1024 * 1024

export type Sticker = { uid: number; path: string }

export type StickerPack = {
  uid: number
  name: string
  description: string
  status: StickerStatus
  reason: string
  created: number
  writer: UserBasicInfo
  holders: number
  owned: boolean
  // 처음부터 들어 있어 모든 회원이 쓰는 묶음. 이전 GOAPI는 보내지 않는다.
  builtIn?: boolean
  stickers: Sticker[]
}

export type StickerRule = { enabled: boolean; minLevel: number; price: number; creatorPoint: number }
export type StickerListResult = StickerRule & { items: StickerPack[]; total: number }
export type StickerMineResult = StickerRule & { owned: StickerPack[]; made: StickerPack[] }
export type StickerListParam = { status?: StickerStatus; keyword?: string; sort?: "popular" | "latest"; page?: number }
