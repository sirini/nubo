import { readFileSync, readdirSync, statSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const root = process.cwd()
const source = (path: string) => readFileSync(resolve(root, path), "utf8")

const vueFilesUnder = (path: string): string[] =>
  readdirSync(path).flatMap((entry) => {
    const target = resolve(path, entry)
    return statSync(target).isDirectory()
      ? vueFilesUnder(target)
      : target.endsWith(".vue")
        ? [target]
        : []
  })

describe("shared NUBO editor contract", () => {
  it("keeps Tiptap implementation out of skin packages", () => {
    for (const file of vueFilesUnder(resolve(root, "app/skins"))) {
      const content = readFileSync(file, "utf8")
      expect(content).not.toContain("@tiptap/")
      expect(content).not.toContain("useTiptapEditor(")
    }
  })

  it("uses the platform editor in every built-in post editor", () => {
    const editors = [
      "app/skins/nubo-minimal-board/components/MinimalBoardEditor.vue",
      "app/skins/nubo-minimal-gallery/components/MinimalGalleryEditor.vue",
      "app/components/editor/PostEditorForm.vue",
      "app/skins/nubo-block-board/components/BlockBoardEditor.vue",
      "app/skins/nubo-exhibit-gallery/components/ExhibitGalleryEditor.vue",
    ]

    for (const file of editors) {
      expect(source(file)).toContain('~/components/editor/NuboTiptapEditor.vue')
      expect(source(file)).toContain("<NuboTiptapEditor")
      expect(source(file)).toContain("<PostOptions")
    }
  })

  it("builds both blog editors on the shared writer", () => {
    for (const file of ["app/skins/nubo-minimal-blog/components/MinimalBlogEditor.vue", "app/skins/nubo-block-blog/components/BlockBlogEditor.vue"]) {
      expect(source(file)).toContain("<BlogWriter")
    }
    const writer = source("app/components/editor/BlogWriter.vue")
    expect(writer).toContain("<NuboTiptapEditor")
    expect(writer).toContain("<DraftBox")
    expect(source("app/components/editor/PublishSheet.vue")).toContain("<PostOptions")
  })

  it("builds the trade and deal editors on the shared post form", () => {
    for (const file of [
      "app/skins/nubo-minimal-trade/components/TradeEditor.vue",
      "app/skins/nubo-minimal-deal/components/DealEditor.vue",
    ]) {
      expect(source(file)).toContain("<PostEditorForm")
    }
  })

  it("uses the platform comment editor in every built-in comment form", () => {
    const forms = [
      "app/skins/nubo-minimal-board/components/MinimalBoardComments.vue",
      "app/skins/nubo-minimal-blog/components/MinimalBlogComments.vue",
      "app/skins/nubo-minimal-gallery/components/MinimalGalleryComments.vue",
      "app/components/board/view/BoardComments.vue",
      "app/skins/nubo-block-board/components/BlockBoardComments.vue",
      "app/skins/nubo-block-blog/components/BlockBlogComments.vue",
      "app/skins/nubo-exhibit-gallery/components/ExhibitGalleryComments.vue",
    ]

    for (const file of forms) {
      expect(source(file)).toContain("<CommentForm")
    }
    const form = source("app/components/comment/CommentForm.vue")
    expect(form).toContain("~/components/editor/NuboTiptapEditor.vue")
    expect(form).toContain('profile="comment"')
  })

  it("exposes table editing through the shared post toolbar", () => {
    const editor = source("app/components/editor/NuboTiptapEditor.vue")
    const tableMenu = source("app/components/editor/NuboEditorTableMenu.vue")
    expect(editor).toContain("<NuboEditorTableMenu")
    expect(tableMenu).toContain("insertTable")
    expect(tableMenu).toContain("addRowAfter")
    expect(tableMenu).toContain("addColumnAfter")
  })
})
