import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { BUN_STEPS } from "../../app/skins/nubo-bbs-hub-home/data/bun"
import { GNUBOARD_CONTACT, GNUBOARD_STEPS } from "../../app/skins/nubo-bbs-hub-home/data/gnuboard"
import { SPEED_CASES, speedRatio } from "../../app/skins/nubo-bbs-hub-home/data/speed"
import { PIXEL_ICONS, pixelPath } from "../../app/utils/pixelIcons"

const read = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("speed comparison", () => {
  it("shows only numbers that the public document also lists", () => {
    const rows = read("docs/SPEED_COMPARISON.md").split("\n").filter((line) => line.startsWith("|"))
    const row = (name: string) => rows.find((line) => line.startsWith(`| ${name} |`)) ?? ""
    const cell = (name: string, column: number) => row(name).split("|")[column + 1]!.trim().replaceAll(",", "")
    const shown = Object.fromEntries(SPEED_CASES.map((item) => [item.key, `${item.nubo} / ${item.gnuboard}`]))
    expect(shown.member).toBe(cell("섞음", 1))
    expect(shown.guest).toBe(cell("섞음", 2))
    expect(shown.gallery).toBe(cell("사진첩", 1))
    expect(shown.search).toBe(`${cell("본문", 1)} / ${cell("본문", 2)}`)
    const paint = rows.filter((line) => line.startsWith("| 첫 화면 |"))[1]!
    expect(shown.phone).toBe(paint.split("|")[2]!.trim())
  })

  it("never rounds the advantage up", () => {
    const ratio = Object.fromEntries(SPEED_CASES.map((item) => [item.key, speedRatio(item)]))
    expect(ratio).toEqual({ guest: 26, member: 1.3, gallery: 2.7, search: 27, phone: 1.3 })
  })
})

describe("bun option", () => {
  it("teaches the same commands as the install guide", () => {
    const guide = read("docs/GETTING_STARTED.md")
    for (const step of BUN_STEPS) expect(guide).toContain(step.code)
    expect(JSON.parse(read("package.json")).scripts["start:bun"]).toBeTruthy()
  })
})

describe("gnuboard import", () => {
  it("teaches the same commands and contact as the guide", () => {
    const guide = read("docs/GNUBOARD5_IMPORT.md")
    for (const step of GNUBOARD_STEPS) expect(guide).toContain(`\n${step.code}\n`)
    expect(guide).toContain(GNUBOARD_CONTACT)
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
