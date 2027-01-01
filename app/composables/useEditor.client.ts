import type { Resp } from "~/types/common"
import type {
  EditorConfigResult,
  EditorInsertImageResult,
  EditorLoadPostResult,
  EditorModifyParam,
  EditorTagItem,
  EditorWriteParam,
} from "~/types/editor"

// 추가 입력 항목과 투표
export const appendPostExtras = (fd: FormData, param: Pick<EditorWriteParam, "fields" | "poll">) => {
  if (param.fields) fd.append("fields", JSON.stringify(param.fields))
  if (param.poll) fd.append("poll", JSON.stringify(param.poll))
}

// 아이템 연결과 구매 정보를 게시글과 같은 요청에 싣는다.
const appendExtras = (fd: FormData, param: EditorWriteParam) => {
  if (param.itemUids) fd.append("itemUids", param.itemUids.join(","))
  appendPostExtras(fd, param)
  const deal = param.deal
  if (!deal) return
  fd.append("dealUrl", deal.url)
  fd.append("dealPrice", String(deal.price || 0))
  fd.append("dealOriginalPrice", String(deal.originalPrice || 0))
  fd.append("dealCurrency", deal.currency)
  fd.append("dealShop", deal.shop)
  fd.append("dealCoupon", deal.coupon)
  fd.append("dealEnds", String(deal.ends || 0))
  fd.append("dealAffiliate", deal.affiliate ? "1" : "0")
  fd.append("dealOfficialUrl", deal.officialUrl)
  fd.append("dealPreviewTitle", deal.previewTitle)
  fd.append("dealPreviewDescription", deal.previewDescription)
  fd.append("dealPreviewImage", deal.previewImage)
}

export const useEditor = () => {
  const { reqPost, reqGet, reqPatch, reqDelete } = useApi()

  // 에디터에서 삽입할 이미지들 업로드
  const uploadEditorImages = async (boardUid: number, files: File[]) => {
    const fd = new FormData()
    for (const file of files) {
      fd.append("images[]", file)
    }
    // 고정 화면과 공지 창은 게시판에 딸리지 않는다.
    if (!boardUid) return await reqPost<Resp<string[]>>("/admin/site/image", fd)
    fd.append("boardUid", boardUid.toString())
    return await reqPost<Resp<string[]>>("/editor/upload/images", fd)
  }

  // 에디터에서 게시판 설정값 가져오기
  const getBoardConfig = async (id: string) => {
    return await reqGet<Resp<EditorConfigResult>>("/editor/config", { id })
  }

  // 추천 태그 목록 가져오기
  const getSuggestionTags = async (tag: string, limit: number = 10) => {
    return await reqGet<Resp<EditorTagItem[]>>("/editor/suggestion/tag", { tag, limit })
  }

  // 유사 게시글 제목들 가져오기
  const getSuggestionTitles = async (title: string, limit: number = 5) => {
    return await reqGet<Resp<string[]>>("/editor/suggestion/title", { title, limit })
  }

  // 본문 삽입용으로 이전에 올려둔 이미지 목록 가져오기
  const getInsertedImages = async (boardUid: number, lastUid: number, bunch: number = 12) => {
    return await reqGet<Resp<EditorInsertImageResult>>("/editor/load/images", {
      boardUid,
      lastUid,
      bunch,
    })
  }

  // 기존에 첨부파일로 업로드한 이미지의 썸네일 이미지 가져오기
  const getThumbnailImage = async (fileUid: number) => {
    return await reqGet<Resp<string>>("/editor/load/thumbnail", { fileUid })
  }

  // 수정할 게시글 내용 가져오기
  const loadOriginalPost = async (boardUid: number, postUid: number, key?: string) => {
    return await reqGet<Resp<EditorLoadPostResult>>("/editor/load/post", { boardUid, postUid }, anonymousHeaders(key))
  }

  // 게시글 수정하기
  const modifyPrevPost = async (param: EditorModifyParam, key?: string) => {
    const fd = new FormData()
    fd.append("boardUid", param.boardUid.toString())
    fd.append("categoryUid", param.categoryUid.toString())
    fd.append("content", param.content)
    fd.append("isNotice", param.isNotice ? "1" : "0")
    fd.append("isSecret", param.isSecret ? "1" : "0")
    fd.append("commentsClosed", param.commentsClosed ? "1" : "0")
    fd.append("postUid", param.postUid.toString())
    fd.append("title", param.title)
    fd.append("tags", param.tags.join(","))
    appendExtras(fd, param)
    for (const file of param.files) {
      fd.append("attachments[]", file)
    }

    return await reqPatch<Resp<null>>("/editor/modify", fd, {}, anonymousHeaders(key))
  }

  // 본문에 추가해뒀던 이미지 삭제하기
  const removeInsertedImage = async (imageUid: number) => {
    return await reqDelete<Resp<null>>("/editor/remove/image", { imageUid })
  }

  // 본문에 첨부했던 파일 삭제하기
  const editorRemoveAttachedFile = async (boardUid: number, postUid: number, fileUid: number, key?: string) => {
    return await reqDelete<Resp<null>>("/editor/remove/attached", { boardUid, postUid, fileUid }, anonymousHeaders(key))
  }

  // 게시글 작성하기
  const writeNewPost = async (param: EditorWriteParam, key?: string) => {
    const fd = new FormData()
    fd.append("boardUid", param.boardUid.toString())
    fd.append("categoryUid", param.categoryUid.toString())
    fd.append("content", param.content)
    fd.append("isNotice", param.isNotice ? "1" : "0")
    fd.append("isSecret", param.isSecret ? "1" : "0")
    fd.append("commentsClosed", param.commentsClosed ? "1" : "0")
    fd.append("title", param.title)
    fd.append("tags", param.tags.join(","))
    appendExtras(fd, param)
    for (const file of param.files) {
      fd.append("attachments[]", file)
    }
    return await reqPost<Resp<number>>("/editor/write", fd, anonymousHeaders(key))
  }

  return {
    getBoardConfig,
    getInsertedImages,
    getSuggestionTags,
    getSuggestionTitles,
    getThumbnailImage,
    loadOriginalPost,
    modifyPrevPost,
    editorRemoveAttachedFile,
    removeInsertedImage,
    uploadEditorImages,
    writeNewPost,
  }
}
