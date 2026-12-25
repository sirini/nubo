import type { Resp } from "~/types/common"
import type { CommentHelpfulResult, UserPointSummary } from "~/types/reward"

export const useReward = () => {
  const { reqGet, reqPost, reqPut } = useApi()

  const getMyPointSummary = async (limit = 20) => {
    return await reqGet<Resp<UserPointSummary>>("/auth/user/points", { limit })
  }

  const markCommentHelpful = async (commentUid: number) => {
    return await reqPost<Resp<CommentHelpfulResult>>("/comment/helpful", { commentUid })
  }

  const getKeywords = () => reqGet<Resp<string[]>>("/auth/user/keywords", {})
  const saveKeywords = (keywords: string[]) =>
    reqPut<Resp<string[]>>("/auth/user/keywords", { keywords })

  return {
    getKeywords,
    saveKeywords,
    getMyPointSummary,
    markCommentHelpful,
  }
}
