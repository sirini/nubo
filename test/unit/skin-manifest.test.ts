import { readdirSync, readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { checkSkinManifest } from "../../app/utils/skinManifest"

const valid = {
  key: "my-skin", name: "내 스킨", version: "1.0.0", author: "나", website: "https://example.com", description: "설명",
  preview: "/preview.webp", features: [], min_nubo_version: "2.0.0",
}

describe("skin manifest", () => {
  it("accepts every built-in skin", () => {
    for (const entry of readdirSync("app/skins", { withFileTypes: true }).filter((item) => item.isDirectory())) {
      expect([entry.name, checkSkinManifest(JSON.parse(readFileSync(`app/skins/${entry.name}/skin.json`, "utf8")))]).toEqual([entry.name, undefined])
    }
  })

  it("accepts the optional menu and sitemap", () => {
    expect(checkSkinManifest({ ...valid, menu: [{ path: "/install", label: { ko: "설치" } }], sitemap: ["/install", { path: "/install", title: "설치" }] })).toBeUndefined()
  })

  it.each([
    ["key", "My Skin"], ["name", ""], ["version", "1.0"], ["author", 3], ["website", "example"], ["preview", undefined],
    ["screenshots", Array.from({ length: 10 }, () => "a")], ["features", "빠름"], ["menu", [{ path: "install", label: {} }]],
    ["menu", [{ path: "/install", label: { ko: "" } }]], ["sitemap", [{ path: "/install" }]], ["min_nubo_version", "v2"],
  ])("explains a wrong %s", (key, value) => {
    expect(checkSkinManifest({ ...valid, [key]: value })).toContain(key)
  })

  it("rejects something that is not an object", () => {
    expect(checkSkinManifest(null)).toBeTruthy()
    expect(checkSkinManifest([])).toBeTruthy()
  })
})
