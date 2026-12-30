import { describe, expect, it } from "vitest"
import { categoryEditOf, categoryProblem, categoryRow } from "../../app/types/category"

describe("board categories", () => {
  it("explains why a list cannot be saved", () => {
    expect(categoryProblem([])).toContain("하나 이상")
    expect(categoryProblem([categoryRow("일반"), categoryRow("  ")])).toContain("이름이 빈")
    expect(categoryProblem([categoryRow("QnA"), categoryRow(" qna ")])).toContain("이름이 같은")
    expect(categoryProblem([categoryRow("QnA", 1), { ...categoryRow("QnA", 2), removed: true }])).toBe("")
  })

  it("keeps the order and sends the posts of a removed category where the administrator chose", () => {
    const [first, second, third, added] = [categoryRow("가", 1, 3), categoryRow("나", 2, 4), categoryRow("다", 3), categoryRow("라")]
    const gone = { ...second, removed: true, moveTo: added.key }
    expect(categoryEditOf([third, gone, first, added])).toEqual({
      items: [{ uid: 3, name: "다" }, { uid: 1, name: "가" }, { uid: 0, name: "라" }],
      removed: [{ uid: 2, to: 2 }],
    })
    // 옮길 곳으로 고른 분류도 지우면 첫 분류로 보낸다.
    expect(categoryEditOf([first, { ...second, removed: true, moveTo: third.key }, { ...third, removed: true }]).removed).toEqual([{ uid: 2, to: 0 }, { uid: 3, to: 0 }])
  })
})
