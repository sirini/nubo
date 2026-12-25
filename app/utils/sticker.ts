import type { Sticker } from "~/types/sticker"

// 관리자가 이모티콘을 내려 그림이 없어져도 이 글자가 남는다. GOAPI가 저장하는 글자와 같다.
export const STICKER_ALT = "[이모티콘]"

const stickerImage = /<img[^>]*\/upload\/stickers\/[^>]*>/g

// 방금 쓴 댓글을 다시 불러오지 않고 보여 주기 위해 서버가 저장하는 모습과 같게 만든다.
export const withSticker = (content: string, sticker: Sticker | null) => {
  if (!sticker) return content
  const text = content.replace(/<[^>]*>/g, "").replace(/&nbsp;/g, " ").trim()
  const body = text || content.includes("<img") ? content.replace(stickerImage, "") : ""
  return `${body}<p><img class="nubo-sticker" src="${sticker.path}" alt="${STICKER_ALT}"></p>`
}

export const hideStickers = (content: string) => content.replace(stickerImage, STICKER_ALT)
