import { BOARD, type BoardConfig } from "~/types/board"

// GOAPI의 GROUP_ONLY_LEVEL. 정한 회원 그룹만 쓰는 곳이다.
const GROUP_ONLY = 254
// 가입하면 받는 레벨
const NEW_MEMBER = 1

/**
 * 글쓰기 버튼을 보여 줄지 정한다. 실제로 막는 일은 GOAPI가 한다.
 * 손님에게는 가입하면 바로 쓸 수 있는 곳에서만 보여 준다.
 */
export const canWriteOn = (config: BoardConfig, user: { uid: number; level: number }, isAdmin: boolean) => {
  // 블로그에는 블로그 주인만 쓴다.
  if (config.type === BOARD.BLOG) return user.uid > 0 && config.admin.board === user.uid
  // 어느 그룹에 들었는지는 글쓰기 화면을 열 때 GOAPI가 알려 준다.
  return isAdmin || (user.uid > 0 && config.level.write === GROUP_ONLY) || Math.max(user.level, NEW_MEMBER) >= config.level.write
}
