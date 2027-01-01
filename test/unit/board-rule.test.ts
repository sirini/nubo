import { readFileSync } from "node:fs"
import { resolve } from "node:path"
import { describe, expect, it } from "vitest"
import { BOARD_RULE } from "~/types/boardRule"
import { apiErrorText } from "~/utils/apiError"
import { boardRuleNotes } from "~/utils/boardRule"

const source = (path: string) => readFileSync(resolve(process.cwd(), path), "utf8")

describe("board rules", () => {
  it("tells the writer only the rules that apply", () => {
    expect(boardRuleNotes(undefined, false)).toEqual([])
    expect(boardRuleNotes(BOARD_RULE, false)).toEqual([])
    const rule = { ...BOARD_RULE, ownOnly: true, alwaysSecret: true, minLength: 10, maxLength: 200, maxFiles: 3, maxFileMb: 5, lockCommented: true, lockDays: 7 }
    expect(boardRuleNotes(rule, false)).toEqual([
      ["boardRule.ownOnly"],
      ["boardRule.length", { min: 10, max: 200 }],
      ["boardRule.maxFiles", { count: 3 }],
      ["boardRule.maxFileMb", { size: 5 }],
      ["boardRule.lockCommented"],
      ["boardRule.lockDays", { days: 7 }],
    ])
    // 길이와 첨부 제한은 관리자에게 적용하지 않는다.
    expect(boardRuleNotes(rule, true)).toEqual([["boardRule.ownOnly"]])
    expect(boardRuleNotes({ ...BOARD_RULE, alwaysSecret: true, maxLength: 9 }, false)).toEqual([["boardRule.alwaysSecret"], ["boardRule.maxLength", { max: 9 }]])
  })

  it("keeps the number in a limit error", () => {
    const t = (key: string, params?: Record<string, string | number>) => `${key}:${params?.count ?? ""}`
    expect(apiErrorText("content is shorter than 30 characters", t)).toBe("apiError.tooShort:30")
    expect(apiErrorText(new Error("only 2 files can be attached"), t)).toBe("apiError.tooManyFiles:2")
    expect(apiErrorText("attached files must be 5MB or smaller", t)).toBe("apiError.fileTooBig:5")
    expect(apiErrorText("something else", t)).toBe("something else")
  })

  it("shows the notes around every list and post, whichever skin is used", () => {
    for (const page of ["index.vue", "page/[page].vue", "search/[option]/[keyword]/[page].vue", "[postUid].vue"]) {
      expect(source(`app/pages/board/[id]/${page}`), page).toMatch(/\.config\.header"[\s\S]*selectedSkin[\s\S]*\.config\.footer"/)
    }
    for (const page of ["write.vue", "[editTargetUid]/edit.vue"]) expect(source(`app/pages/board/[id]/${page}`), page).toContain("<EditorRuleNote />")
  })
})
