// @vitest-environment happy-dom
import { ref } from "vue"
import { afterEach, describe, expect, it } from "vitest"
import { purify } from "../../app/composables/useSanitize"
import { useTiptapEditor } from "../../app/composables/useTiptapEditor.client"
import { canJoinPhotos, isInPhotoRow, joinPhotos, removePhoto, rowColumns, splitPhotos, toggleCaption } from "../../app/utils/editorBlocks"

type Editor = ReturnType<typeof useTiptapEditor>
const open: Editor[] = []
const edit = (html: string) => {
  const editor = useTiptapEditor(ref(html), { profile: "post", onUpdate: () => {} })
  open.push(editor)
  return editor
}
const select = (editor: Editor, src: string) => {
  let found = -1
  editor.state.doc.descendants((node, pos) => void (node.attrs.src === src && (found = pos)))
  editor.commands.setNodeSelection(found)
}
afterEach(() => open.splice(0).forEach((editor) => editor.destroy()))

const A = '<img src="/a.webp">'
const B = '<img src="/b.webp">'

describe("본문 블록은 저장하고 다시 열어도 그대로다", () => {
  for (const html of [
    '<figure data-align="left"><img src="/a.webp" style="width: 50%;" data-align="left" width="2048" height="1365"><figcaption>설명 <strong>굵게</strong></figcaption></figure>',
    `<div data-photo-row="2">${A}<figure>${B}<figcaption>둘째</figcaption></figure></div>`,
    "<details><summary>더 보기</summary><p>안의 글</p><ul><li><p>목록</p></li></ul></details>",
    '<div data-callout="warn"><p>조심</p></div>',
    '<div data-item-card=""><a href="/item/k2"><img src="/k.webp" alt=""><strong>K2</strong><span>Keychron</span></a></div>',
  ]) {
    it(html.slice(0, 40), () => {
      const saved = edit(html).getHTML()
      expect(edit(saved).getHTML()).toBe(saved)
      const normal = (value: string) => [...value.matchAll(/<\/?[a-z]+|[a-z-]+="[^"]*"|[가-힣A-Za-z0-9 ]+(?=<)/g)].map(([token]) => token).sort()
      expect(normal(saved)).toEqual(normal(html))
      const parse = (value: string) => new DOMParser().parseFromString(value, "text/html").body.querySelectorAll("*").length
      expect(parse(purify(saved))).toBe(parse(saved))
    })
  }

  it("그림이 여럿이거나 없는 figure는 안의 내용만 읽는다", () => {
    expect(edit(`<figure>${A}${B}</figure>`).getHTML()).toBe(A + B)
    expect(edit("<figure><p>글</p></figure>").getHTML()).toBe("<p>글</p>")
  })

  it("밖으로 가는 주소는 아이템 카드로 읽지 않는다", () => {
    expect(edit('<div data-item-card=""><a href="https://bad.example/item/x"><strong>가짜</strong></a></div>').getHTML()).not.toContain("data-item-card")
  })
})

describe("사진 다루기", () => {
  it("설명 칸을 붙이고 뗀다", () => {
    const editor = edit(`<p>앞</p>${A}<p>뒤</p>`)
    select(editor, "/a.webp")
    expect(editor.commands.command(toggleCaption)).toBe(true)
    editor.commands.insertContent("바다")
    expect(editor.getHTML()).toBe(`<p>앞</p><figure>${A}<figcaption>바다</figcaption></figure><p>뒤</p>`)
    select(editor, "/a.webp")
    editor.commands.command(toggleCaption)
    expect(editor.getHTML()).toBe(`<p>앞</p>${A}<p>뒤</p>`)
  })

  it("옆 사진과 나란히 놓았다가 푼다", () => {
    const editor = edit(`${A}${B}<p>글</p><img src="/c.webp">`)
    select(editor, "/c.webp")
    expect(canJoinPhotos(editor.state)).toBe(false)
    select(editor, "/b.webp")
    expect(canJoinPhotos(editor.state)).toBe(true)
    editor.commands.command(joinPhotos)
    expect(editor.getHTML()).toContain(`<div data-photo-row="2">${A}${B}</div>`)
    select(editor, "/a.webp")
    expect(isInPhotoRow(editor.state)).toBe(true)
    editor.commands.command(splitPhotos)
    expect(editor.getHTML()).toContain(`${A}${B}<p>글</p>`)
  })

  it("사진을 지우면 설명과 빈 줄도 함께 없어진다", () => {
    const editor = edit(`<figure>${A}<figcaption>바다</figcaption></figure><div data-photo-row="2">${B}<img src="/c.webp"></div><p>글</p>`)
    select(editor, "/a.webp")
    editor.commands.command(removePhoto)
    expect(editor.getHTML()).not.toMatch(/figure|바다/)
    select(editor, "/b.webp")
    editor.commands.command(removePhoto)
    expect(editor.getHTML()).toBe('<img src="/c.webp"><p>글</p>')
  })

  it("한 줄에 놓는 수를 정한다", () => {
    expect([1, 2, 3, 4, 5, 9].map(rowColumns)).toEqual([1, 2, 3, 2, 3, 3])
  })
})
