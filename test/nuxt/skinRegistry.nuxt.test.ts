import { describe, expect, it } from "vitest"
import { resolveSkinComponentPath, useSkins } from "../../app/composables/useSkins"
import { skinSetsOf } from "~/utils/skinSet"

describe("built-in skin registry", () => {
  it("loads every configured default from a valid manifest", () => {
    const { defaults, installed, manifestIssues } = useSkins()

    expect(manifestIssues.value).toEqual([])
    for (const [type, key] of Object.entries(defaults)) {
      expect(installed.value).toContainEqual(expect.objectContaining({ type, key }))
    }
  })

  it("registers minimal board, blog, gallery, news, trade, and deal skins", () => {
    const { installed } = useSkins()
    const boardKeys = installed.value
      .filter((skin) => skin.type === "board")
      .map((skin) => skin.key)

    expect(boardKeys).toEqual(
      expect.arrayContaining([
        "nubo-minimal-board",
        "nubo-minimal-blog",
        "nubo-minimal-gallery",
        "nubo-minimal-news-board",
        "nubo-minimal-trade",
        "nubo-minimal-deal",
      ]),
    )
    // 정리한 구형 계열(nubo-basic-*, nubo-advance-*)이 다시 들어오지 않게 공식 계열만 허용한다.
    expect(boardKeys.every((key) => /^nubo-(minimal|block|exhibit|folio|bbs)-/.test(key))).toBe(true)
  })

  it("registers the folio and blue screen skin sets with their own entries", () => {
    const { installed } = useSkins()
    const expected = [
      { type: "layout", key: "nubo-folio-layout", entry: "Layout" },
      { type: "home", key: "nubo-folio-home", entry: "Home" },
      { type: "board", key: "nubo-folio-gallery", entry: "GalleryList" },
      { type: "board", key: "nubo-folio-gallery", entry: "GalleryView" },
      { type: "layout", key: "nubo-bbs-layout", entry: "Layout" },
      { type: "home", key: "nubo-bbs-home", entry: "Home" },
      { type: "home", key: "nubo-bbs-hub-home", entry: "Install" },
      { type: "board", key: "nubo-bbs-board", entry: "DefaultList" },
    ]
    for (const { type, key, entry } of expected) {
      expect(installed.value).toContainEqual(expect.objectContaining({ type, key }))
      expect(resolveSkinComponentPath(key, entry)).toMatch(new RegExp(`/skins/${key}/${entry}\\.vue$`))
    }
    // 파란 화면 게시판은 목록만 갖고, 글 보기는 기본 스킨으로 넘긴다.
    expect(resolveSkinComponentPath("nubo-bbs-board", "DefaultView", "DefaultView")).toMatch(
      /\/skins\/nubo-minimal-board\/DefaultView\.vue$/,
    )
  })

  it("gives the folio and blue screen families every kind of screen", () => {
    const { installed } = useSkins()
    const sets = skinSetsOf(installed.value)
    for (const family of ["nubo-folio-", "nubo-bbs-"]) {
      const set = sets.find((item) => item.prefix === family)
      for (const type of ["layout", "home", "profile", "login", "privacy", "error", "admin"] as const) {
        expect(set?.members[type], `${family}${type}`).toBe(`${family}${type}`)
      }
    }
    // 관리 화면 스킨은 틀만 갖고, 각 메뉴의 화면은 기본 스킨에서 가져온다.
    expect(resolveSkinComponentPath("nubo-bbs-admin", "Admin")).toMatch(/\/skins\/nubo-bbs-admin\/Admin\.vue$/)
    for (const entry of ["Login", "Join", "Logout", "ResetPassword", "ChangePassword"]) {
      for (const key of ["nubo-folio-login", "nubo-bbs-login"]) {
        expect(resolveSkinComponentPath(key, entry)).toMatch(new RegExp(`/skins/${key}/${entry}\\.vue$`))
      }
    }
  })

  it("registers the block and exhibit skin sets with their own entries", () => {
    const { installed } = useSkins()
    const expected = [
      { type: "layout", key: "nubo-block-layout", entry: "Layout" },
      { type: "home", key: "nubo-block-home", entry: "Home" },
      { type: "home", key: "nubo-block-hub-home", entry: "Home" },
      { type: "board", key: "nubo-block-board", entry: "DefaultList" },
      { type: "board", key: "nubo-block-blog", entry: "BlogList" },
      { type: "layout", key: "nubo-exhibit-layout", entry: "Layout" },
      { type: "home", key: "nubo-exhibit-home", entry: "Home" },
      { type: "board", key: "nubo-exhibit-gallery", entry: "GalleryList" },
    ]
    for (const { type, key, entry } of expected) {
      expect(installed.value).toContainEqual(expect.objectContaining({ type, key }))
      expect(resolveSkinComponentPath(key, entry)).toMatch(new RegExp(`/skins/${key}/${entry}\\.vue$`))
    }
  })

  it("registers nubo-minimal-sensta-home as a photography community home skin", () => {
    const { installed } = useSkins()

    expect(installed.value).toContainEqual(
      expect.objectContaining({ type: "home", key: "nubo-minimal-sensta-home" }),
    )
    expect(resolveSkinComponentPath("nubo-minimal-sensta-home", "Home")).toMatch(
      /\/skins\/nubo-minimal-sensta-home\/Home\.vue$/,
    )
  })

  it("registers nubo-minimal-news-board as a magazine news board skin", () => {
    const { installed } = useSkins()

    expect(installed.value).toContainEqual(
      expect.objectContaining({ type: "board", key: "nubo-minimal-news-board" }),
    )
    expect(resolveSkinComponentPath("nubo-minimal-news-board", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-news-board\/DefaultList\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-minimal-news-board", "DefaultView")).toMatch(
      /\/skins\/nubo-minimal-news-board\/DefaultView\.vue$/,
    )
  })

  it("registers the complete nubo-minimal-* series as NUBO defaults", () => {
    const { defaults, installed } = useSkins()

    expect(defaults).toEqual({
      layout: "nubo-minimal-layout",
      home: "nubo-minimal-home",
      admin: "nubo-minimal-admin",
      login: "nubo-minimal-login",
      profile: "nubo-minimal-profile",
      privacy: "nubo-minimal-privacy",
      error: "nubo-minimal-error",
      board: "nubo-minimal-board",
    })
    for (const [type, key] of Object.entries(defaults)) {
      expect(installed.value).toContainEqual(expect.objectContaining({ type, key }))
    }
    expect(resolveSkinComponentPath("nubo-minimal-layout", "Layout")).toMatch(
      /\/skins\/nubo-minimal-layout\/Layout\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-minimal-admin", "Admin")).toMatch(
      /\/skins\/nubo-minimal-admin\/Admin\.vue$/,
    )
  })

  it("falls back to the deal skin for a deal board that still has the default board skin", () => {
    for (const key of ["nubo-minimal-board", "nubo-basic-board"]) {
      expect(resolveSkinComponentPath(key, "DealList", "DefaultList")).toMatch(
        /\/skins\/nubo-minimal-deal\/DealList\.vue$/,
      )
    }
  })

  it("gracefully resolves legacy basic/advance DB skin keys onto matching minimal skins", () => {
    expect(resolveSkinComponentPath("nubo-basic-board", "BlogList", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-blog\/BlogList\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-basic-board", "GalleryView", "DefaultView")).toMatch(
      /\/skins\/nubo-minimal-gallery\/GalleryView\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-basic-board", "DefaultList", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-board\/DefaultList\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-advance-gallery", "GalleryList", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-gallery\/GalleryList\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-advance-blog", "BlogView", "DefaultView")).toMatch(
      /\/skins\/nubo-minimal-blog\/BlogView\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-basic-trade", "TradeList", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-trade\/TradeList\.vue$/,
    )
  })
})
