import type { UserBasicInfo } from "./user"

// 서버의 models.SuggestionKind, SuggestionStatus와 같아야 한다.
export const SUGGESTION_KIND = { FIX: 0, NOTE: 1, NEW: 2 } as const
export type SuggestionKind = (typeof SUGGESTION_KIND)[keyof typeof SUGGESTION_KIND]
export const SUGGESTION_STATUS = { PENDING: 0, ACCEPTED: 1, APPLIED: 2, DECLINED: 3 } as const
export type SuggestionStatus = (typeof SUGGESTION_STATUS)[keyof typeof SUGGESTION_STATUS]

export type Suggestion = {
  uid: number
  user: UserBasicInfo
  /** 제안한 화면의 주소와 이름 */
  target: string
  title: string
  kind: SuggestionKind
  content: string
  source: string
  status: SuggestionStatus
  answer: string
  created: number
  handled: number
}
export type SuggestionBoard = { enabled: boolean; items: Suggestion[]; helpers: UserBasicInfo[] }
export type SuggestionList = { items: Suggestion[]; total: number }
export type SuggestionInput = Pick<Suggestion, "target" | "title" | "kind" | "content" | "source">
