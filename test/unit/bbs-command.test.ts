import { describe, expect, it } from "vitest"
import { parseBbsCommand } from "../../app/utils/bbsCommand"

const targets = [
  { to: "/board/free/page/1", label: "자유 게시판", word: "free" },
  { to: "/board/photo/page/1", label: "모두의 사진첩", word: "photo" },
  { to: "/install", label: "설치", word: "install" },
]

describe("blue screen command line", () => {
  it("goes to the numbered entry", () => {
    expect(parseBbsCommand("2", targets)).toEqual({ kind: "go", to: "/board/photo/page/1" })
    expect(parseBbsCommand(" 3 ", targets)).toEqual({ kind: "go", to: "/install" })
    expect(parseBbsCommand("9", targets)).toEqual({ kind: "unknown", word: "9" })
  })

  it("goes by board id or name, with or without go", () => {
    expect(parseBbsCommand("go photo", targets)).toEqual({ kind: "go", to: "/board/photo/page/1" })
    expect(parseBbsCommand("GO 사진첩", targets)).toEqual({ kind: "go", to: "/board/photo/page/1" })
    expect(parseBbsCommand("가기 설치", targets)).toEqual({ kind: "go", to: "/install" })
    expect(parseBbsCommand("free", targets)).toEqual({ kind: "go", to: "/board/free/page/1" })
    expect(parseBbsCommand("go nowhere", targets)).toEqual({ kind: "unknown", word: "nowhere" })
  })

  it("knows the short commands", () => {
    expect(parseBbsCommand("t", targets)).toEqual({ kind: "go", to: "/" })
    expect(parseBbsCommand("w", targets, "free")).toEqual({ kind: "go", to: "/board/free/write" })
    expect(parseBbsCommand("w", targets)).toEqual({ kind: "unknown", word: "w" })
  })

  it("searches for anything else that is long enough", () => {
    expect(parseBbsCommand("s 단풍 사진", targets)).toEqual({ kind: "search", keyword: "단풍 사진" })
    expect(parseBbsCommand("업데이트 안내", targets)).toEqual({ kind: "search", keyword: "업데이트 안내" })
    expect(parseBbsCommand("x", targets)).toEqual({ kind: "empty" })
    expect(parseBbsCommand("   ", targets)).toEqual({ kind: "empty" })
  })
})
