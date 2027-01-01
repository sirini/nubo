import { describe, expect, it } from "vitest"
import { buildLlmsText } from "../../server/utils/llms"
import { buildSitemap } from "../../server/utils/sitemap"
import type { SiteMenu, SitePopup } from "../../app/types/site"
import { arrangeGroups, arrangeLinks, foldSections, isMenuUrl, keepUnseen, moved, orderGroups, parseSiteMenu, parseSitePopups, pickPopup, withMemberBoards } from "../../app/utils/siteMenu"

const board = (id: string) => ({ id, name: id.toUpperCase(), info: "", type: 0 as const })
const source = [{ group: "talk", boards: [board("free"), board("qna")] }, { group: "photo", boards: [board("gallery")] }]
const menu: SiteMenu = {
  groups: [
    { id: "photo", label: "사진 &amp; 영상", boards: [{ id: "gallery", hidden: false }] },
    { id: "talk", label: "", boards: [{ id: "qna", hidden: false }, { id: "free", hidden: true }] },
  ],
  links: [{ key: "link:1", label: "소개", url: "/page/about", hidden: false }, { key: "items", label: "", url: "", hidden: true }],
}

describe("site menu", () => {
  it("keeps the original menu until an administrator saves one", () => {
    for (const raw of ["", "{broken", "null", "{}"]) expect(arrangeGroups(source, parseSiteMenu(raw))).toBe(source)
    expect(arrangeLinks([{ key: "items", label: "아이템", to: "/item" }], parseSiteMenu(""))).toEqual([{ key: "items", label: "아이템", to: "/item" }])
  })

  it("applies order, names and hidden boards, and adds new boards at the end", () => {
    const groups = arrangeGroups([...source, { group: "new", boards: [board("later")] }], menu)
    expect(groups.map((group) => [group.group, group.boards.map((item) => item.id)])).toEqual([["사진 &amp; 영상", ["gallery"]], ["talk", ["qna"]], ["new", ["later"]]])
    // 게시판을 다른 그룹으로 옮겨도 숨긴 상태는 그대로다.
    expect(orderGroups([{ group: "photo", boards: [board("free")] }], menu)[0]?.boards[0]?.hidden).toBe(true)
    expect(arrangeGroups([{ group: "talk", boards: [board("free")] }], menu)).toEqual([])
  })

  it("adds the boards of my member groups without touching the shared menu", () => {
    const merged = withMemberBoards(source, [{ group: "talk", ...board("staff") }, { group: "club", ...board("club") }, { group: "talk", ...board("free") }])
    expect(merged.map((group) => [group.group, group.boards.map((item) => item.id)])).toEqual([["talk", ["free", "qna", "staff"]], ["photo", ["gallery"]], ["club", ["club"]]])
    expect(source.map((group) => group.boards.length)).toEqual([2, 1])
    expect(withMemberBoards(source, [])).toBe(source)
  })

  it("mixes added links with built-in ones", () => {
    const links = arrangeLinks([{ key: "items", label: "아이템", to: "/item" }, { key: "install", label: "설치", to: "/install" }], menu)
    expect(links).toEqual([{ key: "link:1", label: "소개", to: "/page/about" }, { key: "install", label: "설치", to: "/install" }])
  })

  it("does not lose boards the saving operator cannot see", () => {
    const next = { groups: [{ id: "talk", label: "", boards: [{ id: "qna", hidden: true }] }], links: [] }
    const kept = keepUnseen(next, menu)
    expect(kept.groups.map((group) => [group.id, group.boards.map((item) => `${item.id}:${item.hidden}`)])).toEqual([["talk", ["qna:true", "free:true"]], ["photo", ["gallery:false"]]])
  })

  it("accepts only site paths and web addresses", () => {
    for (const url of ["/page/about", "https://example.com/a?b=1"]) expect(isMenuUrl(url)).toBe(true)
    for (const url of ["", "//evil.example", "javascript:alert(1)", "/\\evil.example", "/a b", "page/about", "https://u:p@example.com"]) expect(isMenuUrl(url)).toBe(false)
  })

  it("moves items without changing the original", () => {
    const list = ["a", "b", "c"]
    expect([moved(list, 1, -1), moved(list, 1, 1), list]).toEqual([["b", "a", "c"], ["a", "c", "b"], ["a", "b", "c"]])
  })
})

describe("notice windows", () => {
  const popup = (uid: number, more: Partial<SitePopup> = {}): SitePopup => ({ uid, title: "", content: "", starts: 0, ends: 0, enabled: true, homeOnly: false, ...more })

  it("shows one window for the right time and place", () => {
    const popups = [popup(1, { ends: 100 }), popup(2, { starts: 300 }), popup(3, { homeOnly: true }), popup(4)]
    expect(pickPopup(popups, "/", 200, [])?.uid).toBe(3)
    expect(pickPopup(popups, "/board/free/1", 200, [])?.uid).toBe(4)
    expect(pickPopup(popups, "/", 200, [3, 4])).toBeUndefined()
    expect(pickPopup(popups, "/", 300, [3])?.uid).toBe(2)
  })

  it("survives a broken setting", () => {
    for (const raw of ["", "{", "{}"]) expect(parseSitePopups(raw)).toEqual([])
  })
})

describe("fixed pages", () => {
  it("folds the text under each heading", () => {
    expect(foldSections('<p>안내</p><h2 style="text-align:center">가입은 <b>어떻게</b> 하나요 &amp; 얼마예요?</h2><p>무료</p><h4>작은 제목</h4><h3>탈퇴</h3><p>설정에서</p>')).toEqual({
      intro: "<p>안내</p>",
      sections: [{ title: "가입은 어떻게 하나요 & 얼마예요?", body: "<p>무료</p><h4>작은 제목</h4>" }, { title: "탈퇴", body: "<p>설정에서</p>" }],
    })
    expect(foldSections("<p>제목 없음</p>").sections).toEqual([])
  })

  it("appears in the sitemap and llms.txt", () => {
    const pages = { boards: [], posts: [], items: [], pages: [{ slug: "about", name: "소개", modified: 1_700_000_000_000 }] }
    expect(buildSitemap("https://example.com", pages)).toContain("<loc>https://example.com/page/about</loc><lastmod>")
    const site = { title: "사이트", tagline: "", description: "", image: "", icon: "", links: [] }
    expect(buildLlmsText("https://example.com", site, "", pages, [], "")).toContain("[소개](https://example.com/page/about)")
  })
})
