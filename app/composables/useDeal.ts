import type { Resp } from "~/types/common"
import type { LinkPreview } from "~/types/deal"

export const useDeal = () => {
  const { reqPost, reqPatch } = useApi()
  return {
    // 제품 소개 페이지에서 제목·설명·이미지·가격 후보 가져오기
    loadPreview: (url: string) => reqPost<Resp<LinkPreview>>("/editor/link/preview", { url }),
    // 품절·조기 종료 표시 바꾸기
    updateClosed: (boardUid: number, postUid: number, closed: boolean) =>
      reqPatch<Resp<null>>("/editor/deal/status", { boardUid, postUid, closed }),
  }
}
