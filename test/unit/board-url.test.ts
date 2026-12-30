import { describe, expect, it } from "vitest"
import { boardChoiceFromQuery, boardListPath, boardPageCount, isNewPost, pageNumbers, wasEdited, withQuery } from "../../app/utils/boardUrl"

describe("board list address", () => {
  it("reads only choices it knows", () => {
    expect(boardChoiceFromQuery({ category: "12", sort: "likes" })).toEqual({ category: 12, sort: "likes" })
    expect(boardChoiceFromQuery({ category: "-1", sort: "price" })).toEqual({ category: 0, sort: "" })
    expect(boardChoiceFromQuery({ category: ["7", "8"] })).toEqual({ category: 7, sort: "" })
  })

  it("goes back to the page and choices the post was opened from", () => {
    expect(boardListPath("free", {})).toBe("/board/free/page/1")
    expect(boardListPath("free", { page: "3", category: "12", sort: "views" })).toBe("/board/free/page/3?category=12&sort=views")
    expect(boardListPath("free", { page: "3;drop", sort: "x" })).toBe("/board/free/page/1")
    expect(withQuery("/board/free/page/1", {})).toBe("/board/free/page/1")
  })
})

describe("page numbers", () => {
  it("keeps the current page in the middle and stays in range", () => {
    expect(pageNumbers(1, 1)).toEqual([1])
    expect(pageNumbers(1, 9)).toEqual([1, 2, 3, 4, 5])
    expect(pageNumbers(5, 9)).toEqual([3, 4, 5, 6, 7])
    expect(pageNumbers(9, 9)).toEqual([5, 6, 7, 8, 9])
  })

  it("counts the room notices take on every page", () => {
    expect(boardPageCount(40, 20, 0)).toBe(2)
    expect(boardPageCount(40, 20, 2)).toBe(3)
    expect(boardPageCount(40, 20, 25)).toBe(2)
    expect(boardPageCount(0, 20, 0)).toBe(1)
  })
})

describe("marks", () => {
  it("marks a post new for a day and edited after a minute", () => {
    const now = 1_800_000_000_000
    expect(isNewPost(now - 60_000, now)).toBe(true)
    expect(isNewPost(now - 25 * 3_600_000, now)).toBe(false)
    expect(isNewPost(0, now)).toBe(false)
    expect(wasEdited(now, now + 30_000)).toBe(false)
    expect(wasEdited(now, now + 90_000)).toBe(true)
    expect(wasEdited(now, 0)).toBe(false)
  })
})
