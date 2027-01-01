export type ManageAction = "move" | "copy" | "trash" | "restore" | "purge" | "category"

export type ManageParam = {
  boardUid: number
  postUids: number[]
  action: ManageAction
  targetBoardUid?: number
  categoryUid?: number
  reason?: string
}

export type ManageResult = { done: number[]; failed: number }

export type TrashItem = {
  postUid: number
  title: string
  writer: string
  remover: string
  reason: string
  removed: number
  // 아주 지워지는 때
  expires: number
}

export type TrashList = { items: TrashItem[]; total: number; hasNext: boolean }
