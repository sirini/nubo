import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("built-in post management actions", () => {
  it("shows the shared delete action only to the writer or a board administrator", () => {
    const action = source("app/components/board/view/BoardPostDeleteButton.vue")

    expect(action).toContain('v-if="isWriter || isAdmin"')
    expect(action).toContain('@click="confirmRemovePost(view.post.uid)"')
    expect(action).toContain('@confirm="remove(view.config.uid, view.post.uid)"')
    expect(action).toContain('variant="destructive"')
  })

  it("provides the shared delete action across board, blog, and gallery views", () => {
    for (const path of [
      "app/skins/nubo-minimal-board/DefaultView.vue",
      "app/skins/nubo-minimal-blog/BlogView.vue",
      "app/skins/nubo-minimal-gallery/components/MinimalGalleryDetails.vue",
      "app/skins/nubo-block-board/DefaultView.vue",
      "app/skins/nubo-block-blog/BlogView.vue",
      "app/skins/nubo-exhibit-gallery/components/ExhibitGalleryDetails.vue",
    ]) {
      const view = source(path)
      expect(view, path).toContain("<BoardPostDeleteButton")
      expect(view, path).toContain("<PostReportButton")
      expect(view, path).toContain("<ItemLinks")
    }
  })

  it("shares deletion, reporting, and item links with trade and deal views", () => {
    const shell = source("app/components/board/view/BoardViewShell.vue")
    for (const part of ["<BoardPostDeleteButton", "<PostReportButton", "<ItemLinks"]) {
      expect(shell).toContain(part)
    }
    for (const path of [
      "app/skins/nubo-minimal-trade/TradeView.vue",
      "app/skins/nubo-minimal-deal/DealView.vue",
    ]) {
      expect(source(path), path).toContain("<BoardViewShell>")
    }
  })

  it("uses the protected board deletion endpoint", () => {
    const boardApi = source("app/composables/useBoard.ts")

    expect(boardApi).toContain('return await $fetch<Resp<null>>("/board/remove/post"')
    expect(boardApi).toContain('method: "DELETE"')
  })
})
