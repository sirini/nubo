import { smallBodyPhoto } from "./bodyPhoto"

/** 본문에 든 사진의 주소를 나온 차례대로 준다. 이 사이트에 올린 것만 표지로 쓸 수 있다. */
export const bodyPhotos = (html: string) => [
  ...new Set([...html.matchAll(/<img\b[^>]*\bsrc="(\/upload\/[^"]+\.(?:webp|avif|png|jpe?g|gif))"/gi)].map(([, src]) => src!)),
]

const nameOf = (src: string) => src.replace(/-w\d{1,5}\.webp$/, "")

/** 저장한 표지가 본문의 어느 사진인지 찾는다. 본문의 사진이 아니면 빈 글이다. */
export const coverPhoto = (html: string, cover: string) => (cover && bodyPhotos(html).find((src) => nameOf(src) === nameOf(cover))) || ""

/** 본문에 넣지 않고 표지로만 쓰는 사진. 다른 사이트에서 옮겨 온 글에 있으며, 글을 고쳐도 남겨야 한다. */
export const isOwnCover = (cover: string) => cover.startsWith("/upload/thumbnails/")

/** 글쓴이가 고르지 않았으면 본문의 첫 사진을 쓴다. 첨부 사진이 있으면 지금까지처럼 그 사진이 표지다. */
export const coverToSave = (html: string, picked: string, hasAttachedPhoto: boolean) => {
  if (isOwnCover(picked)) return picked
  const photo = coverPhoto(html, picked) || (hasAttachedPhoto ? "" : bodyPhotos(html)[0] || "")
  return smallBodyPhoto(photo)
}

// 다른 사이트에서 옮겨 온 표지는 본문 사진과 이름의 앞 여덟 글자가 같다.
const importedCover = /\/t([0-9a-f]{8})\.webp$/

/** 본문 위에 크게 보여 줄 표지. 바로 아래 본문에 같은 사진이 나오면 두 번 보이지 않게 뺀다. */
export const leadCover = (html: string, cover: string) => {
  const name = isOwnCover(cover) ? cover.match(importedCover)?.[1] : undefined
  const repeated = name ? bodyPhotos(html).some((src) => new RegExp(`/${name}[0-9a-f]{8}\\.`).test(src)) : coverPhoto(html, cover)
  return repeated ? "" : cover
}
