import { toast } from "vue-sonner"
import { STATUS, type BoardViewResult } from "~/types/board"
import {
  COMMENT_RESULT,
  type CommentReactionParam,
  type CommentModifyParam,
  type CommentRemoveParam,
  type CommentReplyParam,
  type CommentResult,
  type CommentWriteParam,
} from "~/types/comment"
import type { Sticker } from "~/types/sticker"
import type { UserMyResult } from "~/types/user"
import { normalizeReactionState } from "~/types/reaction"
import { withSticker } from "~/utils/sticker"

export const useCommentStore = defineStore("comment", () => {
  const { t } = useI18n()
  const { loadInitCommentList, write, reply, remove, modify, reaction } = useComment()
  const { notifyAchievementCheck } = useAchievementInbox()
  const comments = ref<CommentResult[]>([])
  const isLoading = ref<boolean>(false)
  const isConfirmDialog = ref<boolean>(false)
  const page = ref<number>(1)
  const totalCommentCount = ref<number>(0)
  const limit = ref<number>(20)
  const view = ref<BoardViewResult | null>(null)
  const target = ref({ reply: 0, remove: 0, modify: 0 })
  // 비밀 댓글로 남길지
  const secret = ref(false)
  const pendingLikes = new Set<number>()

  // 변수들 초기화하기
  const clear = () => {
    isLoading.value = false
    page.value = 1
    isLoading.value = false
    target.value = { reply: 0, remove: 0, modify: 0 }
    secret.value = false
  }

  // 댓글 목록 가져오기
  const getInitComments = async (viewResult: BoardViewResult) => {
    view.value = viewResult
    if (isLoading.value || !view.value) return
    try {
      isLoading.value = true
      const response = await loadInitCommentList({
        boardUid: view.value.config.uid,
        postUid: view.value.post.uid,
        userUid: 0 /* not used */,
        page: page.value,
        limit: limit.value,
      })
      if (!response || !response.success || !response.result) {
        toast(`❌ 댓글 목록을 가져오지 못했습니다: ${response?.error}`)
        return
      }
      comments.value = response.result.comments.map((comment) => ({ ...comment, ...normalizeReactionState(comment) }))
      totalCommentCount.value = response.result.totalCommentCount

      comments.value.map((comment) => {
        comment.writer.name = recoverChars(comment.writer.name)
      })
    } catch (e) {
      toast(`❌ 댓글 목록을 가져오지 못했습니다: ${e}`)
    } finally {
      isLoading.value = false
    }
  }

  // 댓글에 다중 리액션 남기기
  const setCommentReaction = async (param: CommentReactionParam) => {
    const current = comments.value.find((comment) => comment.uid === param.commentUid)
    if (!current || current.myReaction === param.reaction || pendingLikes.has(param.commentUid)) return

    try {
      pendingLikes.add(param.commentUid)
      const response = await reaction(param)
      if (!response.success) {
        toast(`❌ 댓글에 리액션을 남기지 못했습니다: ${apiErrorText(response.error, t)}`)
        return
      }

      const latest = comments.value.find((comment) => comment.uid === param.commentUid)
      if (latest) {
        const state = normalizeReactionState(response.result)
        latest.reactions = state.reactions
        latest.myReaction = state.myReaction
        latest.liked = state.myReaction === "like"
        latest.like = state.reactions.like
      }
    } catch (e) {
      toast(`❌ 댓글에 리액션을 남기지 못했습니다: ${e}`)
    } finally {
      pendingLikes.delete(param.commentUid)
    }
  }

  // 댓글 수정하기
  const modifyComment = async (param: CommentModifyParam) => {
    try {
      const response = await modify(param)
      if (!response.success) {
        toast(`❌ 댓글을 수정하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return false
      }

      const target = comments.value.find((c) => c.uid === param.modifyTargetUid)
      if (target) {
        target.content = param.content
        if (param.isSecret !== undefined) target.status = param.isSecret ? STATUS.SECRET : STATUS.NORMAL
      }
      toast(`✅ 댓글을 성공적으로 수정하였습니다`)
      clear()
      return true
    } catch (e) {
      toast(`❌ 댓글을 수정하지 못했습니다: ${e}`)
      return false
    }
  }

  // 댓글 삭제하기
  const removeComment = async (param: CommentRemoveParam) => {
    try {
      const response = await remove(param)
      if (!response.success) {
        toast(`❌ 댓글을 삭제하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return false
      }
      const target = comments.value.findIndex((c) => c.uid === param.removeTargetUid)
      if (target > -1) {
        // 직계 자식이 있으면 대표 문구로 남기고, 없으면 행을 지운다(고아는 최상위로 승격된다).
        const child = comments.value.find(
          (c) =>
            (c.parentUid || (c.replyUid !== c.uid ? c.replyUid : 0)) === param.removeTargetUid,
        )
        if (child) {
          const parent = comments.value.at(target)
          if (parent) {
            parent.content = "(deleted)"
          }
        } else {
          comments.value.splice(target, 1)
        }
      }
      toast(`✅ 댓글을 성공적으로 삭제하였습니다`)
      clear()
      return true
    } catch (e) {
      toast(`❌ 댓글을 삭제하지 못했습니다: ${e}`)
      return false
    }
  }

  // 답글 남기기
  const replyComment = async (param: CommentReplyParam, user: UserMyResult, sticker: Sticker | null = null) => {
    try {
      const response = await reply({ ...param, stickerUid: sticker?.uid ?? 0 })
      if (!response.success) {
        toast(`❌ 답글을 남기지 못했습니다: ${apiErrorText(response.error, t)}`)
        return false
      }
      notifyAchievementCheck()
      const comment = { ...COMMENT_RESULT }
      comment.uid = response.result
      const targetComment = comments.value.find((c) => c.uid === param.replyTargetUid)
      comment.replyUid = targetComment?.replyUid || param.replyTargetUid
      comment.parentUid = param.replyTargetUid
      comment.depth = (targetComment?.depth ?? 0) + 1
      comment.writer = { uid: user.uid, name: recoverChars(user.name), profile: user.profile }
      comment.content = withSticker(param.content, sticker)
      comment.status = param.isSecret ? STATUS.SECRET : STATUS.NORMAL
      comment.postUid = param.postUid
      comment.submitted = Date.now()

      const target = comments.value.findIndex((c) => c.uid === param.replyTargetUid)
      if (target > -1) {
        comments.value.splice(target + 1, 0, comment)
      } else {
        comments.value.push(comment)
      }
      toast(`✅ 답글을 성공적으로 추가하였습니다`)
      clear()
      return true
    } catch (e) {
      toast(`❌ 답글을 남기지 못했습니다: ${e}`)
      return false
    }
  }

  // 댓글 작성하기
  const writeComment = async (param: CommentWriteParam, user: UserMyResult, sticker: Sticker | null = null) => {
    param.content = param.content.trim()
    if (param.content.length < 10 && !sticker) {
      toast(`⚠️ 댓글 내용이 너무 짧습니다: ${param}`)
      return false
    }

    try {
      isLoading.value = true
      const response = await write({ ...param, stickerUid: sticker?.uid ?? 0 })
      if (!response.success) {
        toast(`❌ 댓글을 작성하지 못했습니다: ${apiErrorText(response.error, t)}`)
        return false
      }
      const comment = { ...COMMENT_RESULT }
      comment.uid = response.result
      comment.replyUid = response.result
      comment.writer = { uid: user.uid, name: recoverChars(user.name), profile: user.profile }
      comment.content = withSticker(param.content, sticker)
      comment.status = param.isSecret ? STATUS.SECRET : STATUS.NORMAL
      comment.postUid = param.postUid
      comment.submitted = Date.now()
      comments.value.push(comment)
      notifyAchievementCheck()

      toast(`✅ 댓글을 성공적으로 작성하였습니다`)
      clear()
      return true
    } catch (e) {
      toast(`❌ 댓글을 작성하지 못했습니다: ${e}`)
      return false
    } finally {
      isLoading.value = false
    }
  }

  return {
    comments,
    isLoading,
    isConfirmDialog,
    page,
    secret,
    target,
    totalCommentCount,

    getInitComments,
    setCommentReaction,
    modifyComment,
    removeComment,
    replyComment,
    writeComment,
  }
})
