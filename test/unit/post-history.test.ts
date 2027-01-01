import { readFileSync } from "node:fs"
import { describe, expect, it } from "vitest"
import { apiErrorText } from "~/utils/apiError"

const t = (key: string, params?: Record<string, string | number>) => `${key}${params ? ` ${JSON.stringify(params)}` : ""}`

describe("수정 기록, 주소 막기, 별명 규칙", () => {
  it("GOAPI의 이유를 화면 언어로 바꾼다", () => {
    expect(apiErrorText("the name can be changed again in 12 days", t)).toBe('apiError.nameWait {"count":"12"}')
    expect(apiErrorText("this name cannot be used", t)).toBe("apiError.nameForbidden")
    expect(apiErrorText("this network address is blocked by the site administrator", t)).toBe("apiError.ipBlocked")
    expect(apiErrorText("you cannot block your own network address", t)).toBe("apiError.ipSelf")
    expect(apiErrorText("edit history not found", t)).toBe("apiError.revisionGone")
  })
  it("고치기 전의 본문도 정제해서 보여 준다", () => {
    const source = readFileSync("app/components/board/view/PostRevisions.vue", "utf8")
    expect(source).toContain('v-html="sanitize(opened.content)"')
  })
})
