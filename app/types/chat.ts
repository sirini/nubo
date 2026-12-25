import type { UserBasicInfo } from "./user"

// 쪽지 목록용 정보 타입 정의
export type ChatItem = {
  sender: UserBasicInfo
  uid: number
  message: string
  timestamp: number
}

// 쪽지 내용 보기용 정보 타입 정의
export type ChatHistory = {
  uid: number
  userUid: number
  message: string
  timestamp: number
  readAt: number
  // 거래 글에서 시작한 메시지에만 온다.
  post?: ChatPost
}

export type ChatPost = {
  uid: number
  boardId: string
  title: string
}

export type ChatReadResult = {
  throughUid: number
  readAt: number
  updatedCount: number
}
