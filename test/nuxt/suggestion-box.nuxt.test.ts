import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { describe, expect, it, vi } from "vitest"
import { clearNuxtData } from "#imports"
import SuggestionBox from "../../app/components/suggestion/SuggestionBox.vue"

const user = { uid: 7, name: "키보드&amp;축", profile: "" }
const note = { uid: 1, user, target: "/a", title: "가", kind: 1, content: "&lt;b&gt;조용&lt;/b&gt;합니다", source: "https://example.com/x?a=1&amp;b=2", status: 1, answer: "", created: 1, handled: 1 }
let board: unknown = null
registerEndpoint("/api/suggestion/list", () => ({ success: true, error: "", code: 0, result: board }))

const mount = async () => {
  clearNuxtData()
  const wrapper = await mountSuspended(SuggestionBox, { props: { target: "/a", name: "가" }, slots: { off: () => "꺼짐" } })
  return wrapper
}

describe("suggestion box", () => {
  it("shows published notes as plain text and credits the helpers", async () => {
    board = { enabled: true, items: [note], helpers: [user] }
    const wrapper = await mount()
    await vi.waitFor(() => expect(wrapper.text()).toContain("<b>조용</b>합니다"))
    expect(wrapper.html()).not.toContain("<b>조용")
    expect(wrapper.text()).toContain("이 글을 함께 고친 회원: 키보드&축")
    const source = wrapper.get('a[rel*="ugc"]')
    expect(source.attributes("href")).toBe("https://example.com/x?a=1&b=2")
    expect(wrapper.text()).toContain("로그인하고 제안하기")
  })

  it("shows the fallback while suggestions are off", async () => {
    board = { enabled: false, items: [], helpers: [] }
    const wrapper = await mount()
    await vi.waitFor(() => expect(wrapper.text()).toBe("꺼짐"))
  })
})
