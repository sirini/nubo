import type { Board } from "./board"
import type { Reaction } from "./reaction"

export type FeedKind = "posts" | "comments"

// 글이면 uid와 postUid가 같다. 댓글이면 title은 댓글이 달린 글의 제목, content는 댓글이다.
export type FeedItem = {
  uid: number
  postUid: number
  board: { id: string; type: Board; name: string }
  title: string
  content?: string
  cover?: string
  writer: { uid: number; name: string; profile: string }
  secret: boolean
  submitted: number
  comment: number
  like: number
}
export type FeedList = { items: FeedItem[]; hasNext: boolean }

export type PostReactor = { uid: number; name: string; profile: string; reaction: Reaction; timestamp: number }
export type PostReactorList = { items: PostReactor[]; total: number }

// 서버에 둔 쓰다 만 글. data는 이 웹이 저장한 WriteDraftParam의 JSON이고 목록에는 없다.
export type SavedDraft = { uid: number; boardId: string; boardName: string; title: string; data?: string; modified: number; publishAt?: number; publishError?: string }
