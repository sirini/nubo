// @vitest-environment happy-dom
import { ref } from "vue"
import { describe, expect, it } from "vitest"
import { purify, useSanitize } from "../../app/composables/useSanitize"
import { useTiptapEditor } from "../../app/composables/useTiptapEditor.client"
import { smallBodyPhoto, withPhotoSizes } from "../../app/utils/bodyPhoto"
import { dropKeptEdits, findKeptEdits, keptEditKey, readKeptEdits, sameDraft, storeKeptEdit, type KeptEdit } from "../../app/utils/keptEdit"
import { cleanPastedHtml } from "../../app/utils/pastedHtml"

const reopen = (html: string) => {
  const editor = useTiptapEditor(ref(html), { profile: "post", onUpdate: () => {} })
  const result = editor.getHTML()
  editor.destroy()
  return result
}

describe("올린 글을 다시 고칠 때", () => {
  it("표시 없이 저장된 유튜브 영상도 영상으로 남긴다", () => {
    const old = '<p>앞</p><div><iframe width="640" height="480" src="https://www.youtube-nocookie.com/embed/dQw4w9WgXcQ?rel=1"></iframe></div><p>뒤</p>'
    for (const html of [old, old.replace("<div>", '<div data-youtube-video="">')]) {
      const again = reopen(reopen(html))
      expect(again).toContain('<div data-youtube-video="">')
      expect(again.match(/embed\/dQw4w9WgXcQ/g)).toHaveLength(1)
      expect(purify(again)).toContain("data-youtube-video")
    }
  })

  it("다른 곳의 동영상이나 지도도 지우지 않는다", () => {
    const again = reopen('<p>앞</p><p><iframe src="https://player.vimeo.com/video/1" width="640" height="360"></iframe></p>')
    expect(again).toContain('<iframe src="https://player.vimeo.com/video/1" width="640" height="360">')
  })

  it("사진 정렬, 합친 칸, 칸 너비, 시작 번호를 지킨다", () => {
    const again = purify(reopen('<img src="/a.webp" data-align="center" style="width: 50%;"><ol start="3"><li><p>셋</p></li></ol><table><tbody><tr><th colspan="2" colwidth="120,80"><p>합친 칸</p></th></tr><tr><td><p>가</p></td><td><p>나</p></td></tr></tbody></table>'))
    expect(again).toContain('data-align="center"')
    expect(again).toContain('<ol start="3">')
    expect(again).toContain('colspan="2"')
    expect(again).toContain('colwidth="120,80"')
    expect(again).toContain("<colgroup>")
  })
})

describe("붙여넣은 글", () => {
  it("다른 프로그램의 글자색과 글꼴만 지운다", () => {
    const clean = cleanPastedHtml('<p style="text-align: center; color: #000"><span style="color: rgb(0, 0, 0); font-family: Arial; font-weight: 700">굵게</span><font color="#000" face="Arial">글</font></p>')
    expect(clean).not.toMatch(/color|Arial/)
    expect(clean).toContain("text-align: center")
    expect(clean).toContain("font-weight: 700")
  })

  it("이 편집기에서 복사한 글의 색은 둔다", () => {
    const own = '<p data-pm-slice="1 1 []"><span style="color: #dc2626">빨강</span></p>'
    expect(cleanPastedHtml(own)).toBe(own)
  })
})

describe("본문 사진 크기", () => {
  const large = "/upload/images/2027/01/02/ab12cd34-w2048.webp"
  it("짝이 있는 사진에만 작은 크기를 알린다", () => {
    expect(smallBodyPhoto(large)).toBe("/upload/images/2027/01/02/ab12cd34-w1024.webp")
    expect(withPhotoSizes(`<p>글</p><img alt="설명" src="${large}" style="width: 50%;">`)).toBe(
      `<p>글</p><img alt="설명" srcset="/upload/images/2027/01/02/ab12cd34-w1024.webp 1024w, ${large} 2048w" sizes="(min-width: 896px) 896px, 100vw" src="${large}" style="width: 50%;">`,
    )
    for (const src of ["/upload/images/2027/01/02/ab12cd34-w1100.webp", "/upload/images/2027/01/01/ab12cd34.webp", "https://example.com/a.webp"]) {
      expect(smallBodyPhoto(src)).toBe(src)
      expect(withPhotoSizes(`<img src="${src}">`)).toBe(`<img src="${src}">`)
    }
  })

  it("정제한 글에 적용하고, 글자로 적은 태그는 건드리지 않는다", () => {
    expect(useSanitize().sanitize(`<p>글</p><img src="${large}">`)).toContain("srcset=")
    expect(useSanitize().sanitize(`<p>&lt;img src="${large}"&gt;</p>`)).not.toContain("srcset=")
  })
})

describe("고치다 만 글", () => {
  const edit = (updatedAt: number): KeptEdit => ({ userUid: 1, base: 5, updatedAt, draft: { title: "가", content: "<p>나</p>", tags: [], isSecret: false, isNotice: false, categoryUid: 1 } })
  const now = 100 * 24 * 60 * 60 * 1000

  it("깨진 값과 오래된 값을 버리고 최근 열 개만 둔다", () => {
    expect(readKeptEdits("깨진 값", now)).toEqual({})
    expect(readKeptEdits({ 1: null, 2: { updatedAt: now }, 3: edit(1) }, now)).toEqual({})
    const many = Object.fromEntries(Array.from({ length: 15 }, (_, index) => [100 + index, edit(now - index)]))
    expect(Object.keys(readKeptEdits(many, now))).toHaveLength(10)
    expect(readKeptEdits(many, now)[100]).toBeDefined()
  })

  it("저장한 시각만 다르면 같은 내용으로 본다", () => {
    const { draft } = edit(1)
    expect(sameDraft({ ...draft, updatedAt: 1 }, { ...draft, updatedAt: 2 })).toBe(true)
    expect(sameDraft(draft, { ...draft, title: "다" })).toBe(false)
  })

  it("다른 탭이 남긴 글을 지우지 않고, 저장소가 깨져 있어도 쓴다", () => {
    localStorage.setItem("nubo-kept-edits", "{깨짐")
    storeKeptEdit("1", edit(Date.now()))
    // 번호만 적어 둔 예전 자리도 읽는다.
    localStorage.setItem("nubo-kept-edits", JSON.stringify({ 1: edit(Date.now()), 2: edit(Date.now() - 5) }))
    storeKeptEdit(keptEditKey(2), edit(Date.now()))
    storeKeptEdit(keptEditKey(23), edit(Date.now()))
    storeKeptEdit("1")
    expect([1, 2, 23].map((uid) => findKeptEdits(uid).length)).toEqual([0, 2, 1])
    dropKeptEdits(2)
    expect([2, 23].map((uid) => findKeptEdits(uid).length)).toEqual([0, 1])
    localStorage.clear()
  })
})
