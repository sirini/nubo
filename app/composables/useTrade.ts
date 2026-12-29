import { appendPostExtras } from "~/composables/useEditor.client"
import type { Resp } from "~/types/common"
import type {
  TradeContract,
  TradeLoadResult,
  TradeMineResult,
  TradeModifyParam,
  TradePartner,
  TradeRating,
  TradeReputation,
  TradeStatus,
  TradeViewResult,
  TradeWatchState,
  TradeWriteParam,
} from "~/types/trade"

const toFormData = (param: TradeWriteParam | TradeModifyParam) => {
  const fd = new FormData()
  fd.append("boardUid", String(param.boardUid))
  fd.append("categoryUid", String(param.categoryUid))
  fd.append("content", param.content)
  fd.append("isNotice", param.isNotice ? "1" : "0")
  fd.append("isSecret", param.isSecret ? "1" : "0")
  fd.append("commentsClosed", param.commentsClosed ? "1" : "0")
  fd.append("title", param.title)
  fd.append("tags", param.tags.join(","))
  fd.append("brand", param.brand)
  fd.append("price", String(param.price))
  fd.append("priceType", String(param.priceType))
  fd.append("currency", param.currency)
  fd.append("productCondition", String(param.productCondition))
  fd.append("location", param.location)
  fd.append("shippingType", String(param.shippingType))
  if (param.itemUids) fd.append("itemUids", param.itemUids.join(","))
  appendPostExtras(fd, param)
  if ("postUid" in param) fd.append("postUid", String(param.postUid))
  for (const file of param.files) fd.append("attachments[]", file)
  return fd
}

export const useTrade = () => {
  const { reqGet, reqPost, reqPatch } = useApi()
  return {
    // 거래 상태만 새로 읽는다. 조회수는 올리지 않는다.
    reloadView: (id: string, postUid: number) =>
      reqGet<Resp<TradeViewResult>>("/board/view", { id, postUid, latestLimit: 5, needUpdateHit: false }),
    loadPost: (boardUid: number, postUid: number) =>
      reqGet<Resp<TradeLoadResult>>("/trade/load", { boardUid, postUid }),
    writePost: (param: TradeWriteParam) =>
      reqPost<Resp<{ postUid: number }>>("/trade/write", toFormData(param)),
    modifyPost: (param: TradeModifyParam) =>
      reqPatch<Resp<null>>("/trade/modify", toFormData(param)),
    updateStatus: (boardUid: number, postUid: number, status: TradeStatus) => {
      const fd = new FormData()
      fd.append("boardUid", String(boardUid))
      fd.append("postUid", String(postUid))
      fd.append("status", String(status))
      return reqPatch<Resp<null>>("/trade/status", fd)
    },
    updateWatch: (boardUid: number, postUid: number, watching: boolean) =>
      reqPatch<Resp<TradeWatchState>>("/trade/watch", { boardUid, postUid, watching }),
    loadMine: () => reqGet<Resp<TradeMineResult>>("/trade/mine", {}),
    loadPartners: (boardUid: number, postUid: number) =>
      reqGet<Resp<TradePartner[]>>("/trade/partners", { boardUid, postUid }),
    requestContract: (boardUid: number, postUid: number, buyerUid: number) =>
      reqPost<Resp<TradeContract | null>>("/trade/contract", { boardUid, postUid, buyerUid }),
    replyContract: (contractUid: number, accept: boolean) =>
      reqPatch<Resp<null>>("/trade/contract", { contractUid, accept }),
    writeReview: (contractUid: number, rating: TradeRating, content: string) =>
      reqPost<Resp<null>>("/trade/review", { contractUid, rating, content }),
    loadReputation: (userUid: number) =>
      reqGet<Resp<TradeReputation>>("/trade/reputation", { userUid }),
  }
}
