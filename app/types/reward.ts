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
}

export type CommentHelpfulResult = {
  commentUid: number
  helpfulCount: number
  added: boolean
  pointsAwarded: number
}
