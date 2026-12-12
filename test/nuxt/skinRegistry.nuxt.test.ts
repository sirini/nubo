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

  it("registers board, blog, and gallery as separate board skins", () => {
    const { installed } = useSkins()
    const boardKeys = installed.value
      .filter((skin) => skin.type === "board")
      .map((skin) => skin.key)

    expect(boardKeys).toEqual(
      expect.arrayContaining([
        "nubo-basic-board",
        "nubo-basic-blog",
        "nubo-advance-blog",
        "nubo-basic-gallery",
        "nubo-advance-gallery",
      ]),
    )
  })

  it("registers the advance home as an independent home skin", () => {
    const { installed } = useSkins()

    expect(installed.value).toContainEqual(
      expect.objectContaining({ type: "home", key: "nubo-advance-home" }),
    )
    expect(resolveSkinComponentPath("nubo-advance-home", "Home")).toMatch(
      /\/skins\/nubo-advance-home\/Home\.vue$/,
    )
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

  it("registers nubo-minimal-board, blog, and gallery skins and resolves minimal defaults", () => {
    const { defaults, installed } = useSkins()

    expect(defaults.board).toBe("nubo-minimal-board")
    for (const key of ["nubo-minimal-board", "nubo-minimal-blog", "nubo-minimal-gallery"]) {
      expect(installed.value).toContainEqual(expect.objectContaining({ type: "board", key }))
    }
    expect(resolveSkinComponentPath("nubo-minimal-board", "BlogList", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-blog\/BlogList\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-minimal-board", "GalleryView", "DefaultView")).toMatch(
      /\/skins\/nubo-minimal-gallery\/GalleryView\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-minimal-board", "DefaultList", "DefaultList")).toMatch(
      /\/skins\/nubo-minimal-board\/DefaultList\.vue$/,
    )
  })

  it("keeps legacy basic-board selections on their matching blog and gallery UI", () => {
    expect(resolveSkinComponentPath("nubo-basic-board", "BlogList", "DefaultList")).toMatch(
      /\/skins\/nubo-basic-blog\/BlogList\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-basic-board", "GalleryView", "DefaultView")).toMatch(
      /\/skins\/nubo-basic-gallery\/GalleryView\.vue$/,
    )
    expect(resolveSkinComponentPath("nubo-basic-board", "DefaultList", "DefaultList")).toMatch(
      /\/skins\/nubo-basic-board\/DefaultList\.vue$/,
    )
  })

  it("keeps the advance gallery independent for every gallery route", () => {
    for (const entry of ["GalleryList", "GalleryView", "GalleryWrite", "GalleryModify"]) {
      expect(resolveSkinComponentPath("nubo-advance-gallery", entry, "DefaultList")).toMatch(
        new RegExp(`/skins/nubo-advance-gallery/${entry}\\.vue$`),
      )
    }
  })

  it("keeps the advance blog independent for every blog route", () => {
    for (const entry of ["BlogList", "BlogView", "BlogWrite", "BlogModify"]) {
      expect(resolveSkinComponentPath("nubo-advance-blog", entry, "DefaultList")).toMatch(
        new RegExp(`/skins/nubo-advance-blog/${entry}\\.vue$`),
      )
    }
  })
})
