export const REPORT_TARGET = { USER: 0, POST: 1, COMMENT: 2, CHAT: 3, STICKER: 4, ITEM_REVIEW: 5 } as const
export type ReportTarget = 0 | 1 | 2 | 3 | 4 | 5

export const REPORT_REASON = {
  OTHER: 0,
  SPAM: 1,
  FRAUD: 2,
  ABUSE: 3,
  SEXUAL: 4,
  PRIVACY: 5,
  ILLEGAL: 6,
  FALSE_INFO: 7,
} as const
export type ReportReason = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7

export const REPORT_RESOLUTION = {
  NONE: 0,
  DISMISSED: 1,
  WARNED: 2,
  REMOVED: 3,
  RESTRICTED: 4,
} as const
export type ReportResolution = 0 | 1 | 2 | 3 | 4

export type ContentReportParam = {
  targetType: ReportTarget
  targetUid: number
  reason: ReportReason
  content: string
}

export type ReportTargetInfo = {
  type: ReportTarget
  uid: number
  ownerUid: number
  boardId: string
  postUid: number
  status: number
  exists: boolean
}

export const SANCTION = { POST: 0, COMMENT: 1, CHAT: 2, TRADE: 3 } as const
export type SanctionScope = 0 | 1 | 2 | 3

export type MyRestriction = {
  scope: SanctionScope
  reason: string
  started: number
  // 0이면 끝나는 날이 없다.
  ends: number
}
export type MyRestrictionResult = { items: MyRestriction[]; contact: string }

export type UserSanction = {
  uid: number
  userUid: number
  adminUid: number
  adminName: string
  reportUid: number
  scope: SanctionScope
  reason: string
  started: number
  ends: number
  revoked: number
  active: boolean
}

export type SanctionCreateParam = {
  userUid: number
  reportUid: number
  scopes: SanctionScope[]
  days: number
  reason: string
}
