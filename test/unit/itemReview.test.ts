import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { formatBought, formatQuestions, parseQuestions } from "../../app/utils/item"

describe("item review questions", () => {
  it("reads one question per line and writes it back", () => {
    const questions = parseQuestions("쓰는 곳: 집, 회사 , 집\n\n비율： 16:9, 4:3\n답 없는 질문")
    expect(questions).toEqual([
      { name: "쓰는 곳", options: ["집", "회사"] },
      { name: "비율", options: ["16:9", "4:3"] },
      { name: "답 없는 질문", options: [] },
    ])
    expect(formatQuestions([{ name: "R&amp;D", options: ["집", "회사"] }])).toBe("R&D: 집, 회사")
  })

  it("shows the purchase month without guessing a missing one", () => {
    expect(formatBought("2026-01", "ko-KR")).toBe("2026년 1월")
    expect(formatBought("2024", "ko-KR")).toBe("2024년")
    expect(formatBought("", "ko-KR")).toBe("")
  })

  it("has a web route for every review request", () => {
    for (const [file, path] of [["reviews.get", "/item/reviews$"], ["reviews/brief.get", "/item/reviews/brief$"], ["review.get", "/item/review$"], ["review.put", "/item/review`"], ["review.delete", "/item/review`"]])
      expect(readFileSync(`server/api/item/${file}.ts`, "utf8")).toContain(path)
  })
})
