import { describe, expect, it } from "vitest"
import { resolveSkinComponentPath, useSkins } from "../../app/composables/useSkins"

describe("built-in skin registry", () => {
  it("loads every configured default from a valid manifest", () => {
    const { defaults, installed, manifestIssues } = useSkins()

    expect(manifestIssues.value).toEqual([])
    for (const [type, key] of Object.entries(defaults)) {
      expect(installed.value).toContainEqual(expect.objectContaining({ type, key }))
    }
  })

  it("registers minimal board, blog, gallery, news, and trade skins", () => {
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
      ]),
    )
    expect(boardKeys.every((key) => key.startsWith("nubo-minimal-"))).toBe(true)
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
