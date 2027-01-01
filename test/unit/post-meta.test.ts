import { describe, expect, it } from "vitest"
import { appendExtras } from "../../app/composables/useEditor.client"
import type { EditorWriteParam } from "../../app/types/editor"
import { bodyPhotos, coverPhoto, coverToSave, leadCover } from "../../app/utils/postMeta"

const A = "/upload/images/2027/01/01/0000000a-w2048.webp"
const B = "/upload/images/2027/01/01/0000000b-w800.webp"
const html = `<p>글</p><img src="${A}" alt="가"><figure><img alt="" src="${B}"></figure><img src="https://other.example/upload/x.webp"><img src="${A}">`

describe("표지", () => {
  it("본문에 든 이 사이트의 사진만 차례대로 고른다", () => {
    expect(bodyPhotos(html)).toEqual([A, B])
  })
  it("고르지 않으면 첫 사진, 첨부 사진이 있으면 비워 둔다", () => {
    const small = A.replace("2048", "1024")
    expect(coverToSave(html, "", false)).toBe(small)
    expect(coverToSave(html, "", true)).toBe("")
    expect(coverToSave(html, B, true)).toBe(B)
    expect(coverToSave(html, "/upload/gone.webp", false)).toBe(small)
    expect(coverPhoto(html, small)).toBe(A)
  })
  it("본문에 없는 옮겨 온 표지는 글을 고쳐도 남는다", () => {
    expect(coverToSave(html, "/upload/thumbnails/2020/01/01/t0000000c.webp", false)).toBe("/upload/thumbnails/2020/01/01/t0000000c.webp")
  })
  it("본문에 나오는 표지는 위에 또 보여 주지 않는다", () => {
    expect(leadCover(html, A.replace("2048", "1024"))).toBe("")
    expect(leadCover(html, "/upload/thumbnails/a.webp")).toBe("/upload/thumbnails/a.webp")
    const moved = '<img src="/upload/images/2020/01/01/0123456789abcdef.webp">'
    expect(leadCover(moved, "/upload/thumbnails/2020/01/01/t01234567.webp")).toBe("")
    expect(leadCover(moved, "/upload/thumbnails/2020/01/01/t89abcdef.webp")).toBe("/upload/thumbnails/2020/01/01/t89abcdef.webp")
  })
})

describe("글과 함께 보내는 값", () => {
  it("쇼핑 정보가 없어도 요약과 표지를 보내고, 빈 값은 지우라는 뜻으로 보낸다", () => {
    const form = new FormData()
    appendExtras(form, { summary: "요약", cover: "" } as EditorWriteParam)
    expect([...form.entries()]).toEqual([["summary", "요약"], ["cover", ""]])
    const old = new FormData()
    appendExtras(old, {} as EditorWriteParam)
    expect([...old.keys()]).toEqual([])
  })
})
