import { describe, expect, it } from "vitest"
import { isInAppBrowser } from "../../app/utils/inAppBrowser"
import { returnPath } from "../../app/utils/returnPath"

// GOAPI의 pkg/utils/return_path_test.go와 같은 주소로 시험한다.
describe("where a sign-in may return to", () => {
  it("accepts screens of this site", () => {
    for (const path of ["/board/free/12", "/board/free/12?page=2#comment-3", "/board/free/search/tag/%ED%82%A4/1", "/author/1"]) {
      expect(returnPath(path)).toBe(path)
    }
  })

  it("refuses other sites, sign-in screens and broken values", () => {
    for (const path of ["", "/", "board/1", "//evil.example", "/\\evil.example", "/a\\b", "https://evil.example/", "javascript:alert(1)",
      "/auth", "/auth/login?redirect=/", "/%61uth/login", "/board\r\nSet-Cookie: a=b", "/board/키보드", `/${"a".repeat(500)}`, undefined, ["/a", "/b"]]) {
      expect(returnPath(path)).toBe("")
    }
  })

  it("knows browsers inside other apps", () => {
    const base = "Mozilla/5.0 (Linux; Android 16; SM-S931N"
    expect(isInAppBrowser(`${base}; wv) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36;KAKAOTALK 2510`)).toBe(true)
    expect(isInAppBrowser("Mozilla/5.0 (iPhone) AppleWebKit/605.1.15 Mobile/15E148 Instagram 400")).toBe(true)
    expect(isInAppBrowser(`${base}) AppleWebKit/537.36 Chrome/140 Mobile Safari/537.36`)).toBe(false)
  })
})
