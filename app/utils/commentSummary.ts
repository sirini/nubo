import { recoverChars, stripTags } from "~/composables/useUtils"

// 댓글을 한 줄로 줄여 보여 줄 때 쓴다. 이모티콘이나 사진만 있는 댓글은 글자가 없으므로 무엇이 들어 있는지 대신 적는다.
export const commentSummary = (content: string, labels: { sticker: string; photo: string }) => {
  const text = recoverChars(stripTags(content)).replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim()
  if (text) return text
  return /<img\b/i.test(content) ? labels.photo : labels.sticker
}
