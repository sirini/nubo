// @vitest-environment happy-dom
import { ref } from "vue"
import { afterEach, describe, expect, it } from "vitest"
import { useTiptapEditor } from "../../app/composables/useTiptapEditor.client"
import { copyBlock, currentBlock, moveBlock, readyBlock, removeBlock, slashAt, TEXT_BLOCKS, turnBlock } from "../../app/utils/blockTools"

type Editor = ReturnType<typeof useTiptapEditor>
const open: Editor[] = []
const edit = (html: string) => {
  const editor = useTiptapEditor(ref(html), { profile: "post", onUpdate: () => {} })
  open.push(editor)
  return editor
}
const at = (editor: Editor, index: number) => {
  let pos = 0
  for (let i = 0; i < index; i++) pos += editor.state.doc.child(i).nodeSize
  return pos
}
afterEach(() => open.splice(0).forEach((editor) => editor.destroy()))

describe("블록 다루기", () => {
  it("위아래로 옮겨도 커서는 그 블록을 따라간다", () => {
    const editor = edit("<p>하나</p><h2>둘둘</h2><hr><p>셋</p>")
    editor.commands.setTextSelection(at(editor, 1) + 2)
    expect(editor.commands.command(moveBlock(at(editor, 1), 1))).toBe(true)
    expect(editor.getHTML()).toBe("<p>하나</p><hr><h2>둘둘</h2><p>셋</p>")
    expect(currentBlock(editor.state)!.node.textContent).toBe("둘둘")
    editor.commands.command(moveBlock(currentBlock(editor.state)!.pos, -1))
    editor.commands.command(moveBlock(currentBlock(editor.state)!.pos, -1))
    expect(editor.getHTML()).toBe("<h2>둘둘</h2><p>하나</p><hr><p>셋</p>")
    expect(editor.commands.command(moveBlock(0, -1))).toBe(false)
  })

  it("베끼고 지운다. 마지막 하나를 지우면 빈 문단이 남는다", () => {
    const editor = edit("<p>하나</p>")
    editor.commands.command(copyBlock(0))
    expect(editor.getHTML()).toBe("<p>하나</p><p>하나</p>")
    editor.commands.command(removeBlock(0))
    editor.commands.command(removeBlock(0))
    expect(editor.getHTML()).toBe("<p></p>")
  })

  it("어떤 모양으로 바꿔도 글과 그림이 남는다", () => {
    const sources = [
      "<p>가 <strong>나</strong></p>",
      "<h2>가 나</h2>",
      "<ul><li><p>가</p><ul><li><p>나</p></li></ul></li></ul>",
      '<blockquote><p>가</p><img src="/a.webp"><p>나</p></blockquote>',
      "<details><summary>가</summary><p>나</p></details>",
      '<div data-callout="tip"><p>가</p><p>나</p></div>',
      "<pre><code>가\n나</code></pre>",
    ]
    for (const source of sources)
      for (const kind of TEXT_BLOCKS) {
        const editor = edit(source)
        expect(editor.commands.command(turnBlock(0, kind)), `${source} → ${kind}`).toBe(true)
        const html = editor.getHTML()
        expect(editor.state.doc.textContent.replace(/\s/g, ""), html).toBe("가나")
        expect(html.includes("/a.webp"), html).toBe(source.includes("/a.webp"))
        expect(() => editor.state.doc.check()).not.toThrow()
      }
  })

  it("그림과 표는 글 모양으로 바꾸지 않는다", () => {
    expect(edit('<img src="/a.webp"><p>x</p>').commands.command(turnBlock(0, "quote"))).toBe(false)
  })

  it("쓰던 글이 있으면 그 아래에 빈 줄을 만든다", () => {
    const editor = edit("<p>가</p><p>나</p>")
    editor.commands.command(readyBlock(0))
    expect(editor.getHTML()).toBe("<p>가</p><p></p><p>나</p>")
    editor.commands.command(readyBlock(currentBlock(editor.state)!.pos))
    expect(editor.getHTML()).toBe("<p>가</p><p></p><p>나</p>")
  })

  it("줄 맨 앞의 빗금에서만 블록 메뉴를 연다", () => {
    const query = (html: string) => {
      const editor = edit(html)
      editor.commands.setTextSelection(editor.state.doc.content.size - 1)
      return slashAt(editor.state)?.query
    }
    expect(query("<p>/</p>")).toBe("")
    expect(query("<p>/사진</p>")).toBe("사진")
    expect(query("<p>가/사진</p>")).toBeUndefined()
    expect(query("<p>/사진 넣기</p>")).toBeUndefined()
    expect(query("<p>/usr/bin</p>")).toBeUndefined()
    expect(query("<h2>/사진</h2>")).toBeUndefined()
  })
})
