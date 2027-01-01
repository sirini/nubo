// 게시판마다 정하는 글쓰기 규칙. 0과 false는 정하지 않았다는 뜻이다.
export type BoardRule = {
  lockCommented: boolean
  lockDays: number
  ownOnly: boolean
  alwaysSecret: boolean
  minLength: number
  maxLength: number
  maxFiles: number
  maxFileMb: number
  mailNewPost: boolean
}

export const BOARD_RULE: BoardRule = {
  lockCommented: false,
  lockDays: 0,
  ownOnly: false,
  alwaysSecret: false,
  minLength: 0,
  maxLength: 0,
  maxFiles: 0,
  maxFileMb: 0,
  mailNewPost: false,
}

export type BoardRuleParam = { boardUid: number; rule: BoardRule; header: string; footer: string }
