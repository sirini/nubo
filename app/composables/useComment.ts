import type {
  CommentLikeParam,
  CommentReactionParam,
  CommentListParam,
  CommentListResult,
  CommentModifyParam,
  CommentRemoveParam,
  CommentReplyParam,
  CommentWriteParam,
} from "~/types/comment"
import type { Resp } from "~/types/common"
import type { ReactionState } from "~/types/reaction"

export const useComment = () => {
  const config = useRuntimeConfig()
  const loadOnce = usePageData()

  // 댓글 목록 가져오기
  const loadInitCommentList = async (param: CommentListParam) => {
    return await loadOnce<Resp<CommentListResult>>("/comment/list", param)
  }

  // 화면이 뜬 뒤에 남은 댓글을 이어서 불러온다.
  const loadMoreCommentList = async (param: CommentListParam) => {
    return await $fetch<Resp<CommentListResult>>("/comment/list", {
      baseURL: config.public.apiBase,
      query: param,
    })
  }

  // 댓글에 좋아요 남기기
  const like = async (param: CommentLikeParam) => {
    return await $fetch<Resp<null>>("/comment/like", {
      baseURL: config.public.apiBase,
      method: "PATCH",
      body: param,
    })
  }

  // 댓글에 다중 리액션 남기기
  const reaction = async (param: CommentReactionParam) => {
    return await $fetch<Resp<ReactionState>>("/comment/reaction", {
      baseURL: config.public.apiBase,
      method: "PATCH",
      body: param,
    })
  }

  // 댓글 수정하기
  const modify = async (param: CommentModifyParam, key?: string) => {
    return await $fetch<Resp<null>>("/comment/modify", {
      baseURL: config.public.apiBase,
      headers: anonymousHeaders(key),
      method: "PATCH",
      body: param,
    })
  }

  // 댓글 삭제하기
  const remove = async (param: CommentRemoveParam, key?: string) => {
    return await $fetch<Resp<null>>("/comment/remove", {
      baseURL: config.public.apiBase,
      headers: anonymousHeaders(key),
      method: "DELETE",
      query: param,
    })
  }

  // 댓글에 답글 남기기
  const reply = async (param: CommentReplyParam, key?: string) => {
    return await $fetch<Resp<number>>("/comment/reply", {
      baseURL: config.public.apiBase,
      headers: anonymousHeaders(key),
      method: "POST",
      body: param,
    })
  }

  // 댓글 작성하기
  const write = async (param: CommentWriteParam, key?: string) => {
    return await $fetch<Resp<number>>("/comment/write", {
      baseURL: config.public.apiBase,
      headers: anonymousHeaders(key),
      method: "POST",
      body: param,
    })
  }

  return {
    loadInitCommentList,
    loadMoreCommentList,
    like,
    reaction,
    modify,
    remove,
    reply,
    write,
  }
}
