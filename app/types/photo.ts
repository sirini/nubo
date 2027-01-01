/** 내가 본문에 넣으려고 올린 사진. 이름과 대체 글은 나만 본다. */
export type Photo = {
  uid: number
  path: string
  name: string
  alt: string
  width: number
  height: number
  created: number
  boardId: string
  boardName: string
}

export type PhotoList = { photos: Photo[]; total: number; more: boolean }

/** 사진을 쓰고 있는 내 글과 쓰다 만 글의 수 */
export type PhotoUsage = { posts: { uid: number; title: string; boardId: string }[]; drafts: number }
