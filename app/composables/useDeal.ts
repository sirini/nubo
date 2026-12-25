import type { Resp } from "~/types/common"
import type { DealDuplicate, LinkPreview } from "~/types/deal"

export const useDeal = () => {
  const { reqPost, reqPatch } = useApi()
  return {
    // 제품 소개 페이지에서 제목·설명·이미지·가격 후보 가져오기
    loadPreview: (url: string) => reqPost<Resp<LinkPreview>>("/editor/link/preview", { url }),
    // 품절·조기 종료 표시 바꾸기
    updateClosed: (boardUid: number, postUid: number, closed: boolean) =>
      reqPatch<Resp<null>>("/editor/deal/status", { boardUid, postUid, closed }),
    // 같은 상품 링크로 이미 올라온 글 찾기
    findDuplicates: (url: string, postUid: number) =>
      reqPost<Resp<DealDuplicate[]>>("/editor/deal/duplicate", { url, postUid }),
    // 품절·종료를 작성자에게 알리기
    reportEnded: (boardUid: number, postUid: number) =>
      reqPost<Resp<{ reports: number; closed: boolean }>>("/editor/deal/report", { boardUid, postUid }),
  }
}
