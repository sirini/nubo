import { describe, expect, it } from "vitest"
import {
  buildOutlineHtml,
  mergeSuggestedTag,
  replaceFirstPhraseInHtml,
} from "../../app/utils/aiAssist"
import { AI_PROVIDER_PRESETS, findAiProviderPreset } from "../../app/utils/aiProviders"
import { CODE } from "../../app/types/common"

describe("AI writing assistant helpers", () => {
  it("builds escaped outline HTML headings and hints", () => {
    const html = buildOutlineHtml([
      { heading: "겨울 바다 <산책>", hint: "바람과 빛의 느낌을 적어보세요." },
      { heading: "돌아오는 길", hint: "" },
    ])
    expect(html).toBe(
      "<h2>겨울 바다 &lt;산책&gt;</h2><p>바람과 빛의 느낌을 적어보세요.</p><h2>돌아오는 길</h2><p></p>",
    )
  })

  it("replaces spelling fix inside text nodes without touching HTML tag attributes", () => {
    const source = `<p data-note="되서">오늘 날씨가 너무 추워 <strong>되서</strong> 카페에 들어갔다. 되서 또 쓰면 안된다.</p>`
    const { html, replaced } = replaceFirstPhraseInHtml(source, "되서", "돼서")
    expect(replaced).toBe(true)
    expect(html).toContain(`data-note="되서"`)
    expect(html).toContain(`<strong>돼서</strong>`)
    expect(html).toContain(`되서 또 쓰면 안된다.`)
  })

  it("returns replaced=false when phrase is not present", () => {
    const { html, replaced } = replaceFirstPhraseInHtml("<p>안녕</p>", "없는문구", "바꿀문구")
    expect(replaced).toBe(false)
    expect(html).toBe("<p>안녕</p>")
  })

  it("deduplicates and normalizes suggested tags", () => {
    expect(mergeSuggestedTag(["사진", "제주"], "#제주")).toEqual(["사진", "제주"])
    expect(mergeSuggestedTag(["사진"], "#에세이")).toEqual(["사진", "에세이"])
  })

  it("exposes semantic AI error codes matching GOAPI", () => {
    expect(CODE.AI_DISABLED).toBe(14)
    expect(CODE.AI_BUDGET_EXHAUSTED).toBe(15)
    expect(CODE.INSUFFICIENT_POINT).toBe(16)
  })

  it("provides OpenAI, OpenRouter, Gemini, Ollama, and Custom presets", () => {
    expect(AI_PROVIDER_PRESETS.map((p) => p.key)).toEqual([
      "openai",
      "openrouter",
      "gemini",
      "ollama",
      "custom",
    ])
    expect(findAiProviderPreset("openrouter").baseUrl).toBe("https://openrouter.ai/api/v1")
    expect(findAiProviderPreset("openai").defaultModel).toBe("gpt-6-luna")
  })
})
