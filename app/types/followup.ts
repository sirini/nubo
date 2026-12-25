export type PostReminder = { postUid: number; boardId: string; title: string; remindAt: number }

export type PostFollowUp = {
  // 0이면 걸어 둔 알림이 없다.
  remindAt: number
  spotlightEnds: number
  canSpotlight: boolean
  canManage: boolean
}
