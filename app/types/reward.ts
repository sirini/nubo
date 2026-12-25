export type PointHistoryItem = {
  uid: number
  boardUid: number
  boardId: string
  boardName: string
  action: "view" | "write" | "comment" | "download" | "reaction" | "ai_assist" | "helpful" | string
  point: number
  created: number
}

export type UserPointSummary = {
  level: number
  point: number
  maxAutoLevel: number
  nextLevel: number
  currentLevelPoint: number
  nextLevelPoint: number
  pointsToNextLevel: number
  progressPercent: number
  history: PointHistoryItem[]
  // 지금까지 모은 포인트. 이전 GOAPI는 보내지 않는다.
  experience?: number
  perks?: LevelPerk[]
}

// 레벨이 오르면 열리는 기능
export type LevelPerk = {
  key: "affiliate" | "board_write" | "sticker" | "spotlight" | string
  level: number
  boardId: string
  boardName: string
  remaining: number
}

export type DailyMission = {
  key: "comment" | "reaction" | "post" | string
  count: number
  target: number
  point: number
  done: boolean
}

export type DailyStatus = {
  progress: UserPointSummary
  checkedIn: boolean
  streak: number
  bestStreak: number
  totalDays: number
  streakBonusDays: number
  checkinPoint: number
  streakBonusPoint: number
  missions: DailyMission[]
  awarded: number
}

export type CommentHelpfulResult = {
  commentUid: number
  helpfulCount: number
  added: boolean
  pointsAwarded: number
}
