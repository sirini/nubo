export type ScrapFolder = { uid: number; name: string; count: number }

export type ScrapItem = {
  postUid: number
  boardId: string
  boardName: string
  title: string
  writer: string
  cover: string
  // 0이면 묶지 않은 것이다.
  folderUid: number
  created: number
  submitted: number
}

export type ScrapList = { folders: ScrapFolder[]; total: number; items: ScrapItem[]; hasNext: boolean }
