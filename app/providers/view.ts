import { toast } from "vue-sonner"
import type { NuboViewContext } from "./contexts/view"
import { STATUS } from "~/types/board"
import type { Reaction } from "~/types/reaction"

export const useViewProvider = (): NuboViewContext => {
  const route = useRoute()
  const auth = useAuthStore()
  const board = useBoardStore()
  const editor = useEditorStore()
  const comment = useCommentStore()
  const sticker = useStickerStore()
  const keys = useAnonymousKeyStore()
  onMounted(keys.load)
  const postUid = parseInt(route.params.postUid as string, 10)
  const isSecretComment = (commentUid: number) =>
    comment.comments.find((item) => item.uid === commentUid)?.status === STATUS.SECRET

  const isAnonymous = () => board.view.config.anonymous === true
  // 익명 글의 글쓴이는 서버도 모르므로 이 브라우저에 있는 열쇠로 가린다. 관리자의 공지는 자기 이름으로 올라간다.
  const isWriter = computed(
    () => auth.user.uid === board.view.post.writer.uid || (isAnonymous() && keys.ownsPost(board.view.post.uid)),
  )
  const isAnonymousPost = () => isAnonymous() && board.view.post.status !== STATUS.NOTICE

  return {
    view: computed(() => board.view),
    config: computed(() => board.view.config),
    listUrl: computed(() => boardListPath(board.view.config.id, route.query)),
    comments: computed(() => comment.comments),
    hasMoreComments: computed(() => comment.hasMore),
    isLoadingComments: computed(() => comment.isLoadingMore),
    loadMoreComments: () => comment.loadMore(),
    findComment: (commentUid: number) => comment.find(commentUid),
    isConfirmRemoveCommentDialog: computed({
      get: () => comment.isConfirmDialog,
      set: (val) => (comment.isConfirmDialog = val),
    }),
    isConfirmRemovePostDialog: computed({
      get: () => board.isConfirmDialog,
      set: (val) => (board.isConfirmDialog = val),
    }),
    isMovePostDialog: computed({
      get: () => board.isMovePostDialog,
      set: (val) => {
        if (!board.isMovingPost || val) board.isMovePostDialog = val
      },
    }),
    isLoadingMoveTargets: computed(() => board.isLoadingMoveTargets),
    isMovingPost: computed(() => board.isMovingPost),
    moveTargets: computed(() => board.moveTargets),
    moveTargetUid: computed({
      get: () => board.moveTargetUid,
      set: (val: number) => (board.moveTargetUid = val),
    }),
    isAdmin: computed(() => board.view.isAdmin),
    isLoggedIn: computed(() => auth.isLoggedIn),
    canWrite: computed(() => canWriteOn(board.view.config, auth.user, board.view.isAdmin)),
    isWriter,
    canEditPost: computed(() => isWriter.value || (board.view.isAdmin && !isAnonymousPost())),
    imgIdx: computed({
      get: () => board.imgIdx,
      set: (val: number) => (board.imgIdx = val),
    }),
    content: computed(() => editor.content),
    commentTarget: computed(() => comment.target),
    commentSecret: computed({ get: () => comment.secret, set: (val: boolean) => (comment.secret = val) }),
    commentRights: (item) => {
      if (isAnonymous()) {
        const own = keys.ownsComment(board.view.post.uid, item.uid)
        return { own, modify: own, remove: own || board.view.isAdmin }
      }
      const own = auth.user.uid > 0 && item.writer.uid === auth.user.uid
      return { own, modify: own || auth.user.uid === 1, remove: own || auth.user.uid === 1 }
    },
    setCommentReaction: async (commentUid: number, reaction: Reaction | null) => {
      await comment.setCommentReaction({
        boardUid: board.view.config.uid,
        commentUid,
        reaction,
      })
    },
    confirmRemoveComment: (commentUid: number) => {
      comment.target.remove = commentUid
      comment.isConfirmDialog = true
    },
    confirmRemovePost: (postUid: number) => {
      board.removeTargetUid = postUid
      board.isConfirmDialog = true
    },
    openMovePostDialog: () => board.openMovePostDialog(),
    removeComment: async () => {
      const removed = await comment.removeComment({
        boardUid: board.view.config.uid,
        userUid: 0 /* 서버가 로그인 정보로 정한다 */,
        removeTargetUid: comment.target.remove,
      })
      if (removed && board.view.post.comment > 0) board.view.post.comment--
      return removed
    },
    setModifyComment: (commentUid: number, content: string) => {
      comment.target.reply = 0
      comment.target.modify = commentUid
      comment.secret = isSecretComment(commentUid)
      editor.content = content
      toast(`👉 기존 댓글을 작성란으로 가져왔습니다`)
    },
    setReplyComment: (commentUid: number, content: string) => {
      comment.target.modify = 0
      comment.target.reply = commentUid
      // 원래 댓글을 인용하므로 비밀 댓글에는 비밀로 답하게 한다.
      comment.secret = isSecretComment(commentUid)
      editor.content = `<blockquote>${content}</blockquote><p>&nbsp;</p>`
      toast(`👉 답글을 남길 댓글을 작성란으로 가져왔습니다`)
    },
    cancelCommentTarget: () => {
      comment.target.reply = 0
      comment.target.modify = 0
      comment.secret = false
      editor.content = ""
    },
    writeNewComment: async () => {
      const written = await comment.writeComment(
        {
          boardUid: board.view.config.uid,
          postUid,
          userUid: 0 /* 서버가 로그인 정보로 정한다 */,
          content: editor.content,
          isSecret: comment.secret,
        },
        auth.user,
        isAnonymous() ? null : sticker.selected,
      )
      if (written) {
        editor.content = ""
        sticker.clear()
        board.view.post.comment++
      }
      return written
    },
    writeReplyComment: async () => {
      const written = await comment.replyComment(
        {
          boardUid: board.view.config.uid,
          postUid,
          userUid: 0 /* 서버가 로그인 정보로 정한다 */,
          content: editor.content,
          isSecret: comment.secret,
          replyTargetUid: comment.target.reply,
        },
        auth.user,
        isAnonymous() ? null : sticker.selected,
      )
      if (written) {
        editor.content = ""
        sticker.clear()
        board.view.post.comment++
      }
      return written
    },
    modifyExistComment: async () => {
      const modified = await comment.modifyComment({
        boardUid: board.view.config.uid,
        postUid,
        userUid: 0 /* 서버가 로그인 정보로 정한다 */,
        content: editor.content,
        isSecret: comment.secret,
        modifyTargetUid: comment.target.modify,
      })
      if (modified) editor.content = ""
      return modified
    },
    downloadFile: async (fileUid: number) => {
      await board.downloadFile(fileUid)
    },
    originalImageUrl: async (fileUid: number) => board.originalImageUrl(fileUid),
    setPostReaction: async (reaction: Reaction | null) => {
      await board.setPostReaction(reaction)
    },
    makeTableOfContents: () => board.makeTableOfContents(),
    updateReadingProgress: (element: string) => board.updateReadingProgress(element),
    clearReadingProgress: () => board.clearReadingProgress(),
    remove: (boardUid: number, postUid: number) => board.remove(boardUid, postUid),
    move: () => board.move(),
  }
}
