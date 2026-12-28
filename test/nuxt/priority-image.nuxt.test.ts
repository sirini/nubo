import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"

const skins = ["nubo-minimal-gallery", "nubo-exhibit-gallery", "nubo-folio-gallery"]

describe("갤러리 스킨의 첫 사진", () => {
  it.each(skins)("%s는 첫 사진을 스크립트보다 먼저 받게 한다", (skin) => {
    const list = readFileSync(`app/skins/${skin}/GalleryList.vue`, "utf8")
    const view = readFileSync(`app/skins/${skin}/GalleryView.vue`, "utf8")
    expect(list).toContain("usePriorityImage(")
    expect(view).toContain("usePriorityImage(")
    // 미리 받는 주소와 화면에 그리는 주소가 다르면 사진을 두 번 받는다.
    expect(list).toContain("v-bind=\"coverImage(post.cover, PHOTO_SIZES)\"")
    expect(list).toContain("coverImage(post.cover, PHOTO_SIZES))")
    expect(view).toContain(":src=\"previewSource\"")
  })
})
