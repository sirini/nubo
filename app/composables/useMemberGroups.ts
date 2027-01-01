import type { AnonymousBoardState } from "~/types/anonymous"
import type { Resp } from "~/types/common"
import type { BoardGate, MemberGroup, MemberGroupUserList } from "~/types/memberGroup"

/** 회원 그룹과 그룹에 맡긴 게시판, 익명 게시판. 최고 관리자만 쓸 수 있다. */
export const useMemberGroups = () => {
  const { reqDelete, reqGet, reqPut } = useApi()
  return {
    loadGroups: () => reqGet<Resp<MemberGroup[]>>("/admin/member-group/list", {}),
    saveGroup: (group: Pick<MemberGroup, "uid" | "name" | "memo">) => reqPut<Resp<MemberGroup[]>>("/admin/member-group/save", group),
    removeGroup: (uid: number) => reqDelete<Resp<MemberGroup[]>>("/admin/member-group/remove", { uid }),
    loadGroupUsers: (uid: number, keyword: string, page: number) => reqGet<Resp<MemberGroupUserList>>("/admin/member-group/users", { uid, keyword, page }),
    setGroupUsers: (groupUid: number, users: number[], on: boolean) => reqPut<Resp<null>>("/admin/member-group/users", { groupUid, users, on }),
    loadUserGroups: (userUid: number) => reqGet<Resp<number[]>>("/admin/member-group/user", { userUid }),
    saveUserGroups: (userUid: number, groups: number[]) => reqPut<Resp<number[]>>("/admin/member-group/user", { userUid, groups }),
    loadGate: (boardUid: number) => reqGet<Resp<BoardGate>>("/admin/board/gate", { boardUid }),
    saveGate: (gate: BoardGate) => reqPut<Resp<BoardGate>>("/admin/board/gate", gate),
    loadAnonymous: (boardUid: number) => reqGet<Resp<AnonymousBoardState>>("/admin/board/anonymous", { boardUid }),
    enableAnonymous: (boardUid: number) => reqPut<Resp<AnonymousBoardState>>("/admin/board/anonymous", { boardUid }),
  }
}
