import { describe, expect, it } from "vitest"
import { matchSkinPage } from "../../app/utils/skinPage"

const files = ["guide/index", "guide/[slug]", "guide/start", "about"]

describe("홈 스킨 전용 화면 주소", () => {
  it("파일 이름과 주소를 맞춘다", () => {
    expect(matchSkinPage(files, "/about")).toEqual({ file: "about", params: {} })
    expect(matchSkinPage(files, "/guide/")).toEqual({ file: "guide/index", params: {} })
    expect(matchSkinPage(files, "/guide/lens")).toEqual({ file: "guide/[slug]", params: { slug: "lens" } })
  })
  it("이름이 같은 파일을 변수 파일보다 먼저 고른다", () => {
    expect(matchSkinPage(files, "/guide/start")?.file).toBe("guide/start")
  })
  it("맞는 화면이 없으면 열지 않는다", () => {
    for (const path of ["/", "/none", "/guide/a/b"]) expect(matchSkinPage(files, path)).toBeNull()
    expect(matchSkinPage([], "/guide")).toBeNull()
  })
})
