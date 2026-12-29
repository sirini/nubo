import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { BUN_STEPS } from "../../app/skins/nubo-bbs-hub-home/data/bun"
import { IMPORT_CONTACT, IMPORT_GUIDES } from "../../app/skins/nubo-bbs-hub-home/data/importGuides"
import { SPEED_RIVALS, speedRatio, type SpeedCase } from "../../app/skins/nubo-bbs-hub-home/data/speed"
import { PIXEL_ICONS, pixelPath } from "../../app/utils/pixelIcons"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

const [GNUBOARD, RHYMIX] = SPEED_RIVALS.map((item) => item.cases) as [SpeedCase[], SpeedCase[]]
const document = read("docs/SPEED_COMPARISON.md")
const tables = (text: string) => {
  const rows = text.split("\n").filter((line) => line.startsWith("|"))
  const row = (name: string) => rows.find((line) => line.startsWith(`| ${name} |`)) ?? ""
  return { rows, cell: (name: string, column: number) => row(name).split("|")[column + 1]!.trim().replaceAll(",", "") }
}
const values = (cases: SpeedCase[]) => Object.fromEntries(cases.map((item) => [item.key, `${item.nubo} / ${item.rival}`]))

describe("speed comparison", () => {
  it("shows only numbers that the public document also lists", () => {
    const { rows, cell } = tables(document.split("\n## 라이믹스\n")[0]!)
    const shown = values(GNUBOARD)
    expect(shown.member).toBe(cell("섞음", 1))
    expect(shown.guest).toBe(cell("섞음", 2))
    expect(shown.gallery).toBe(cell("사진첩", 1))
    expect(shown.search).toBe(`${cell("본문", 1)} / ${cell("본문", 2)}`)
    const paint = rows.filter((line) => line.startsWith("| 첫 화면 |"))[1]!
    expect(shown.phone).toBe(paint.split("|")[2]!.trim())
  })

  it("shows only Rhymix numbers that the public document also lists", () => {
    const [pages, search, paint] = document.split("\n## 라이믹스\n")[1]!.split("\n### ").slice(1, 4).map(tables)
    const shown = values(RHYMIX)
    expect(shown.member).toBe(pages!.cell("섞음", 1))
    expect(shown.guest).toBe(pages!.cell("섞음", 2))
    expect(shown.big).toBe(pages!.cell("섞음", 3))
    expect(shown.search).toBe(`${search!.cell("본문", 1)} / ${search!.cell("본문", 2)}`)
    expect(shown.phone).toBe(paint!.cell("첫 화면", 1))
  })

  it("never rounds the advantage up", () => {
    const ratio = (cases: SpeedCase[]) => Object.fromEntries(cases.map((item) => [item.key, speedRatio(item)]))
    expect(ratio(GNUBOARD)).toEqual({ guest: 26, member: 1.3, gallery: 2.7, search: 27, phone: 1.3 })
    expect(ratio(RHYMIX)).toEqual({ guest: 60, member: 3.4, big: 88, search: 2.1, phone: 1.4 })
  })
})

describe("bun option", () => {
  it("teaches the same commands as the install guide", () => {
    const guide = read("docs/GETTING_STARTED.md")
    for (const step of BUN_STEPS) expect(guide).toContain(step.code)
    expect(JSON.parse(read("package.json")).scripts["start:bun"]).toBeTruthy()
  })
})

describe("import guides", () => {
  it.each(IMPORT_GUIDES)("teaches the same commands and contact as the $key document", (item) => {
    const guide = read(`docs/${item.guide.split("/docs/")[1]}`)
    for (const step of item.steps) expect(guide).toContain(`\n${step.code}\n`)
    expect(guide).toContain(IMPORT_CONTACT)
  })
})

describe("pixel icons", () => {
  it("draws every icon on a 16 by 16 grid", () => {
    for (const [name, rows] of Object.entries(PIXEL_ICONS)) {
      expect(rows, name).toHaveLength(16)
      for (const row of rows) expect(row, name).toMatch(/^[.#]{16}$/)
    }
    expect(pixelPath(["##.#"])).toBe("M0 0h2v1h-2zM3 0h1v1h-1z")
  })
})
