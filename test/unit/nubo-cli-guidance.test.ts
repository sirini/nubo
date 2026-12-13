import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("NUBO v2 minimal skin & admin guidance", () => {
  it("관리자 스킨 화면은 마켓 의존 없이 설치된 미니멀 스킨만 선택한다", () => {
    const skin = source("app/skins/nubo-minimal-admin/Skin.vue")

    expect(skin).not.toContain("nubohub.org/market")
    expect(skin).not.toContain("nuboctl")
    expect(skin).toContain("/admin/skin/setting")
  })
})
