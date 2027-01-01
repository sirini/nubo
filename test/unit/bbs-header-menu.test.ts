import { describe, expect, it } from "vitest"
import { headerMenu } from "../../app/skins/nubo-bbs-layout/components/menu"

const board = (id: string) => ({ id, name: id, info: "", type: 0 as const })
const words = { start: "시작하기", boards: "게시판" }
const base = { guides: [], links: [], words, path: "/", boardId: "", clean: (text: string) => text }

describe("픽셀 스킨의 머리줄 메뉴", () => {
  it("메뉴가 적으면 묶지 않는다", () => {
    expect(headerMenu({ ...base, groups: [{ group: "a", boards: [board("free"), board("qna")] }] }).map((entry) => [entry.label, entry.to])).toEqual([["free", "/board/free/page/1"], ["qna", "/board/qna/page/1"]])
  })
  it("게시판이 많으면 한 묶음으로 접고, 설치 화면은 시작하기에만 둔다", () => {
    const entries = headerMenu({
      ...base,
      groups: [{ group: "a", boards: ["free", "photo", "market", "deal"].map(board) }, { group: "b", boards: [board("blog")] }, { group: "c", boards: [] }],
      links: [{ key: "items", label: "아이템", to: "/item" }, { key: "install", label: "설치", to: "/install" }],
      guides: [{ to: "/install", label: "설치하기", active: false }],
      path: "/board/photo/3", boardId: "photo",
    })
    expect(entries.map((entry) => [entry.label, entry.active, entry.sections?.map((section) => section.items.length)])).toEqual([["시작하기", false, [1]], ["게시판", true, [4, 1]], ["아이템", false, undefined]])
  })
})
