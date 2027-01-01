import { readdirSync, readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"

const app = resolve(__dirname, "../../app")

describe("글쓰기 화면", () => {
  it("모든 스킨의 글쓰기 화면에 임시 저장함이 있다", () => {
    const editors = ["skins", "components/editor"]
      .flatMap((folder) => readdirSync(resolve(app, folder), { recursive: true, encoding: "utf8" }).map((file) => `${folder}/${file}`))
      .filter((file) => file.endsWith(".vue"))
      .map((file) => [file, readFileSync(resolve(app, file), "utf8")] as const)
      .filter(([, source]) => source.includes("NuboTiptapEditor") && source.includes("useNuboWriteContext"))
    expect(editors.length).toBeGreaterThan(6)
    expect(editors.filter(([, source]) => !source.includes("<DraftBox")).map(([file]) => file)).toEqual([])
  })
})
