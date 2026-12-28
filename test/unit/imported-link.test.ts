import { describe, expect, it } from "vitest"
import { parseImportedLink } from "../../server/utils/importedLink"

const parse = (address: string) => {
  const url = new URL(address, "http://nubo")
  return parseImportedLink(url.pathname, url.searchParams)
}

describe("parseImportedLink", () => {
  it("reads Gnuboard post addresses", () => {
    expect(parse("/bbs/board.php?bo_table=free&wr_id=12&page=3#c_15")).toEqual({ board: "free", id: "12" })
    expect(parse("/g5/bbs/board.php?wr_id=12&bo_table=free")).toEqual({ board: "free", id: "12" })
    expect(parse("/free/12")).toEqual({ board: "free", id: "12" })
    expect(parse("/free/%EA%B8%80-%EC%A0%9C%EB%AA%A9/")).toEqual({ board: "free", slug: "글-제목" })
  })

  it("sends other Gnuboard pages to the closest page", () => {
    expect(parse("/bbs/board.php?bo_table=free&page=2")).toEqual({ to: "/board/free/page/1" })
    expect(parse("/bbs/login.php?url=%2F")).toEqual({ to: "/auth/login" })
    expect(parse("/bbs/content.php?co_id=privacy")).toEqual({ to: "/privacy" })
  })

  it("leaves NUBO's own and unsafe addresses alone", () => {
    for (const address of [
      "/", "/board/free", "/user/3", "/item/12", "/auth/login", "/api/board/list", "/upload/12", "/_nuxt/12", "/free", "/free/1/2", "/free/a.png",
      "/bbs/board.php?bo_table=//evil.example&wr_id=1", "/bbs/board.php", "/bbs/write_update.php", "/bbs/constructor.php", "/bbs/content.php?co_id=constructor", "/free/%E0%A4%A",
    ]) expect(parse(address), address).toBeUndefined()
  })
})
