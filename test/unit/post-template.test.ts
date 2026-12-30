import { describe, expect, it } from "vitest"
import { isOnlyTemplate, templateFromText, templateToText } from "../../app/utils/postTemplate"

describe("글 양식", () => {
  it("한 줄을 한 문단으로 바꾸고 다시 열면 그대로다", () => {
    const text = "기종: A & B\n\n<h3>증상</h3>\n해 본 일: 1 < 2"
    const html = templateFromText(text)
    expect(html).toBe("<p>기종: A &amp; B</p><p></p><h3>증상</h3><p>해 본 일: 1 &lt; 2</p>")
    expect(templateToText(html)).toBe(text)
    expect(templateFromText(templateToText(html))).toBe(html)
  })
  it("비어 있으면 양식을 쓰지 않는다", () => {
    expect(templateFromText(" \n\n")).toBe("")
    expect(templateToText("")).toBe("")
  })
  it("양식만 있는 글은 아직 쓰지 않은 글로 본다", () => {
    const template = "<p>기종:</p><h3>증상</h3>"
    expect(isOnlyTemplate('<p>기종:</p>\n<h3 style="text-align:left">증상</h3><p></p>', template)).toBe(true)
    expect(isOnlyTemplate("<p>기종: 65</p><h3>증상</h3>", template)).toBe(false)
    expect(isOnlyTemplate('<p>기종:</p><h3>증상</h3><img src="/a.webp">', template)).toBe(false)
    expect(isOnlyTemplate("", "")).toBe(false)
  })
})
