import type { HomeSidebarBoardResult } from "./home"
import type { UserBasicInfo } from "./user"

/** 회원 그룹. 게시판을 묶는 그룹과는 다르다. boards는 이 그룹을 쓰는 게시판의 이름이다. */
export type MemberGroup = { uid: number; name: string; memo: string; created: number; members: number; boards: string[] }
export type MemberGroupUser = UserBasicInfo & { id: string; level: number; added: number }
export type MemberGroupUserList = { items: MemberGroupUser[]; total: number }

/** 게시판을 회원 그룹에게 어디까지 맡기는지. 서버의 GateScope와 같아야 한다. */
export const GATE = { NONE: 0, ENTER: 1, WRITE: 2 } as const
export type GateScope = (typeof GATE)[keyof typeof GATE]
export type BoardGate = { boardUid: number; scope: GateScope; groups: number[] }

/** 그룹 회원에게만 메뉴에 보이는 게시판 */
export type MemberBoard = HomeSidebarBoardResult & { group: string }

export const MEMBER_GROUP_PAGE = 30
