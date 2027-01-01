export type AnonymousBoardState = {
  boardUid: number
  anonymous: boolean
  // 한 번이라도 글이 있었던 게시판은 익명으로 바꿀 수 없다.
  hasPosts: boolean
  typeOk: boolean
}
