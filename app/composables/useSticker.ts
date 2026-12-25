import type { Resp } from "~/types/common"
import type { StickerListParam, StickerListResult, StickerMineResult, StickerStatus } from "~/types/sticker"

export const useSticker = () => {
  const { reqDelete, reqGet, reqPatch, reqPost } = useApi()
  return {
    loadPacks: (param: StickerListParam) => reqGet<Resp<StickerListResult>>("/sticker/list", param),
    loadMyPacks: () => reqGet<Resp<StickerMineResult>>("/sticker/mine", {}),
    acquirePack: (uid: number) => reqPost<Resp<boolean>>("/sticker/acquire", { uid }),
    submitPack: (form: FormData) => reqPost<Resp<number>>("/sticker/submit", form),
    cancelPack: (uid: number) => reqDelete<Resp<null>>("/sticker/cancel", { uid }),

    // 관리 화면
    loadReviewPacks: (param: StickerListParam) =>
      reqGet<Resp<StickerListResult>>("/admin/sticker/list", param),
    reviewPack: (uid: number, status: StickerStatus, reason = "") =>
      reqPatch<Resp<null>>("/admin/sticker/review", { uid, status, reason }),
  }
}
