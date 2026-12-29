import type { BoardItem } from "~/types/board"
import type { Resp } from "~/types/common"
import type { BoardField, Poll } from "~/types/extra"
import type { ManageParam, ManageResult, TrashList } from "~/types/manage"
import type { ScrapFolder, ScrapList } from "~/types/scrap"

// 스크랩, 투표, 글 관리에 쓰는 요청들
export const usePostTools = () => {
  const { reqDelete, reqGet, reqPost, reqPut } = useApi()
  return {
    // folder가 -1이면 모두, 0이면 묶지 않은 것
    loadScraps: (folder: number, page: number) => reqGet<Resp<ScrapList>>("/board/scrap", { folder, page }),
    saveScrap: (postUid: number, on: boolean, folderUid = 0) => reqPut<Resp<null>>("/board/scrap", { postUid, on, folderUid }),
    saveScrapFolder: (name: string, uid = 0) => reqPost<Resp<ScrapFolder[]>>("/board/scrap/folder", { uid, name }),
    removeScrapFolder: (uid: number) => reqDelete<Resp<null>>("/board/scrap/folder", { uid }),

    votePoll: (postUid: number, choices: number[]) => reqPut<Resp<Poll>>("/board/poll/vote", { postUid, choices }),

    managePosts: (param: ManageParam) => reqPost<Resp<ManageResult>>("/board/manage", param),
    loadTrash: (boardUid: number, page: number) => reqGet<Resp<TrashList>>("/board/trash", { boardUid, page }),
    loadMoveTargets: (boardUid: number) => reqGet<Resp<BoardItem[]>>("/board/move/list", { boardUid }),

    loadBoardFields: (boardUid: number) => reqGet<Resp<BoardField[]>>("/admin/board/fields", { boardUid }),
    saveBoardFields: (boardUid: number, fields: BoardField[]) => reqPut<Resp<BoardField[]>>("/admin/board/fields", { boardUid, fields }),

    loadMutedNoti: () => reqGet<Resp<{ muted: number[] }>>("/home/noti/setting", {}),
    saveMutedNoti: (muted: number[]) => reqPut<Resp<null>>("/home/noti/setting", { muted }),
  }
}
