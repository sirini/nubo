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

  it("reads Rhymix addresses", () => {
    expect(parse("/123")).toEqual({ id: "123" })
    expect(parse("/?document_srl=123")).toEqual({ id: "123" })
    expect(parse("/xe/index.php?mid=free&page=2&document_srl=123")).toEqual({ id: "123" })
    expect(parse("/index.php?mid=my-photo&page=2")).toEqual({ board: "my-photo" })
    expect(parse("/my-photo/123")).toEqual({ board: "my-photo", id: "123" })
    expect(parse("/free/123/comment/456")).toEqual({ board: "free", id: "123" })
    expect(parse("/free/entry/%EA%B3%B5%EA%B0%9C-%EA%B8%80")).toEqual({ board: "free", slug: "공개-글" })
    expect(parse("/free/category/9")).toEqual({ board: "free" })
    expect(parse("/free/page/3")).toEqual({ board: "free" })
    expect(parse("/index.php?act=dispMemberLoginForm")).toEqual({ to: "/auth/login" })
    expect(parse("/index.php")).toEqual({ to: "/" })
  })

  it("leaves NUBO's own and unsafe addresses alone", () => {
    for (const address of [
      "/", "/board/free", "/user/3", "/item/12", "/auth/login", "/api/board/list", "/upload/12", "/_nuxt/12", "/free", "/free/1/2", "/free/a.png",
      "/?q=1", "/?mid=//evil.example", "/?document_srl=1e3", "/board/page/3", "/board/category/3", "/admin/entry/x", "/user/12/comment/3", "/free/entry/%E0%A4%A",
      "/bbs/board.php?bo_table=//evil.example&wr_id=1", "/bbs/board.php", "/bbs/write_update.php", "/bbs/constructor.php", "/bbs/content.php?co_id=constructor", "/free/%E0%A4%A",
    ]) expect(parse(address), address).toBeUndefined()
  })
})
