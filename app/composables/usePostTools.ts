import type { BoardItem } from "~/types/board"
import type { BoardRuleParam } from "~/types/boardRule"
import type { Resp } from "~/types/common"
import type { BoardField, Poll } from "~/types/extra"
import type { FeedKind, FeedList, PostReactorList, SavedDraft } from "~/types/feed"
import type { ManageParam, ManageResult, TrashList } from "~/types/manage"
import type { IpBlockList } from "~/types/ipBlock"
import type { PostRevision } from "~/types/revision"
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

    // userUid가 0이면 모두의 것, before가 0이면 맨 앞부터
    loadFeed: (kind: FeedKind, userUid: number, before: number) => reqGet<Resp<FeedList>>("/home/feed", { kind, userUid, before }),
    loadReactors: (boardUid: number, postUid: number) => reqGet<Resp<PostReactorList>>("/board/reactors", { boardUid, postUid }),

    loadRevisions: (boardUid: number, postUid: number) => reqGet<Resp<PostRevision[]>>("/board/revisions", { boardUid, postUid }),
    loadRevision: (boardUid: number, postUid: number, revisionUid: number) => reqGet<Resp<PostRevision>>("/board/revision", { boardUid, postUid, revisionUid }),
    removeRevision: (boardUid: number, postUid: number, revisionUid: number) => reqDelete<Resp<null>>("/board/revision", { boardUid, postUid, revisionUid }),
    restoreRevision: (boardUid: number, postUid: number, revisionUid: number) => reqPost<Resp<null>>("/board/revision/restore", { boardUid, postUid, revisionUid }),

    loadDrafts: () => reqGet<Resp<SavedDraft[]>>("/editor/drafts", {}),
    loadDraft: (uid: number) => reqGet<Resp<SavedDraft>>("/editor/draft", { uid }),
    saveDraft: (uid: number, boardUid: number, title: string, data: string) => reqPut<Resp<SavedDraft>>("/editor/draft", { uid, boardUid, title, data }),
    // publishAt이 0이면 예약을 취소한다.
    publishDraft: (uid: number, publishAt: number) => reqPut<Resp<null>>("/editor/draft/publish", { uid, publishAt }),
    removeDraft: (uid: number) => reqDelete<Resp<null>>("/editor/draft", { uid }),

    votePoll: (postUid: number, choices: number[]) => reqPut<Resp<Poll>>("/board/poll/vote", { postUid, choices }),

    managePosts: (param: ManageParam) => reqPost<Resp<ManageResult>>("/board/manage", param),
    loadTrash: (boardUid: number, page: number) => reqGet<Resp<TrashList>>("/board/trash", { boardUid, page }),
    loadMoveTargets: (boardUid: number) => reqGet<Resp<BoardItem[]>>("/board/move/list", { boardUid }),

    loadBoardFields: (boardUid: number) => reqGet<Resp<BoardField[]>>("/admin/board/fields", { boardUid }),
    saveBoardFields: (boardUid: number, fields: BoardField[]) => reqPut<Resp<BoardField[]>>("/admin/board/fields", { boardUid, fields }),

    loadTemplate: (boardUid: number) => reqGet<Resp<string>>("/admin/board/template", { boardUid }),
    saveTemplate: (boardUid: number, content: string) => reqPut<Resp<string>>("/admin/board/template", { boardUid, content }),

    loadBoardRule: (boardUid: number) => reqGet<Resp<BoardRuleParam>>("/admin/board/rule", { boardUid }),
    saveBoardRule: (param: BoardRuleParam) => reqPut<Resp<BoardRuleParam>>("/admin/board/rule", param),
    copyBoard: (boardUid: number, id: string, name: string) => reqPost<Resp<number>>("/admin/board/copy", { boardUid, id, name }),

    loadIpBlocks: () => reqGet<Resp<IpBlockList>>("/admin/system/ip-block", {}),
    saveIpBlock: (address: string, memo: string, days: number) => reqPut<Resp<IpBlockList>>("/admin/system/ip-block", { address, memo, days }),
    removeIpBlock: (uid: number) => reqDelete<Resp<IpBlockList>>("/admin/system/ip-block", { uid }),

    loadMutedNoti: () => reqGet<Resp<{ muted: number[] }>>("/home/noti/setting", {}),
    saveMutedNoti: (muted: number[]) => reqPut<Resp<null>>("/home/noti/setting", { muted }),
  }
}
