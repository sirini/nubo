import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { readBody } from "h3"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import DealFields from "../../app/components/deal/DealFields.vue"
import { emptyDeal } from "../../app/types/deal"
import { applyCleanLinks, fillFromPages, fillPrice, highlightsHtml } from "../../app/utils/dealFill"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const longLink = "https://ko.aliexpress.com/item/1.html?pdp_npi=6%40dis&spm=a"
const cleanLink = "https://ko.aliexpress.com/item/1.html"
const status = {
  enabled: true, providerConfigured: true, available: true, unavailableReason: "", model: "m", userPoint: 40,
  pointCosts: { outline: 10, review: 15, polish: 10, deal: 15 } as Record<string, number>, dailyLimit: 20, dailyUsed: 0, dailyRemaining: 20,
}
const answer = {
  title: "One 할인", shop: "AliExpress", price: 374400, originalPrice: 748703, currency: "KRW", coupon: "", ends: "", productName: "Acme One",
  description: "소개", brand: "Acme", model: "One", highlights: ["유선 <연결>"], tags: ["기계식 키보드"], warnings: ["연결 방식이 다릅니다"],
  url: cleanLink, officialUrl: "", previewImage: "https://img.example/a.jpg", affiliate: false, shopRead: true, officialRead: false,
}
const requests: Record<string, unknown>[] = []
let current = status
let pages: Record<string, unknown> = {}
registerEndpoint("/api/editor/link/preview", {
  method: "POST",
  handler: async (event) => {
    const { url } = await readBody(event)
    return pages[url] ? ok(pages[url]) : { success: false, error: "the page could not be opened", code: 1, result: null }
  },
})
let reply: () => unknown = () => ok({})

registerEndpoint("/api/editor/ai/status", () => ok(current))
registerEndpoint("/api/editor/ai/assist", {
  method: "POST",
  handler: async (event) => {
    requests.push(await readBody(event))
    return reply()
  },
})

describe("filling in purchase details", () => {
  beforeEach(() => {
    const editor = useEditorStore()
    editor.deal = { ...emptyDeal(), url: longLink }
    Object.assign(editor, { title: "", content: "", tags: [], tag: "", linkedItems: [] })
    current = structuredClone(status)
    reply = () => ok({ action: "deal", deal: answer, pointsCharged: 15, remainingPoint: 25, dailyRemaining: 19 })
    requests.length = 0
  })
  afterEach(() => vi.restoreAllMocks())

  const open = async () => {
    const wrapper = await mountSuspended(DealFields)
    await flushPromises()
    return wrapper
  }
  const button = (wrapper: Awaited<ReturnType<typeof open>>) =>
    wrapper.findAll("button").find((item) => item.text().includes("AI로 채우기"))

  it("shows the cost, fills the blanks, and reports contradictions", async () => {
    const editor = useEditorStore()
    editor.title = "내가 쓴 제목"
    const wrapper = await open()
    await vi.waitFor(() => expect(button(wrapper)?.text()).toContain("15pt"))
    await button(wrapper)!.trigger("click")
    await vi.waitFor(() => expect(wrapper.text()).toContain("연결 방식이 다릅니다"))
    expect(requests[0]).toMatchObject({ action: "deal", title: "내가 쓴 제목", deal: { url: longLink } })
    expect(editor.title).toBe("내가 쓴 제목")
    expect(editor.deal).toMatchObject({ url: cleanLink, price: 374400, originalPrice: 748703, shop: "AliExpress", previewTitle: "Acme One" })
    expect(editor.content).toContain("유선 &lt;연결&gt;")
    expect(editor.tags).toEqual(["기계식키보드"])
    expect(editor.itemHint).toEqual({ brand: "Acme", name: "One" })
    expect(wrapper.text()).toContain("채운 항목: 판매가, 정가,")
    wrapper.unmount()
  })

  it("drops an answer that arrives after the author has left", async () => {
    let answerNow = () => {}
    reply = () => new Promise((resolve) => (answerNow = () => resolve(ok({ action: "deal", deal: answer, remainingPoint: 25 }))))
    const wrapper = await open()
    await vi.waitFor(() => expect(button(wrapper)).toBeTruthy())
    await button(wrapper)!.trigger("click")
    await vi.waitFor(() => expect(requests.length).toBe(1))
    wrapper.unmount()
    answerNow()
    await new Promise((resolve) => setTimeout(resolve, 50))
    expect(useEditorStore().deal.price).toBe(0)
  })

  it("is hidden when AI is off or the server does not know it, and blocked without points", async () => {
    current = { ...status, enabled: false }
    const off = await open()
    expect(button(off)).toBeUndefined()
    off.unmount()

    const { deal: _, ...older } = status.pointCosts
    current = { ...status, pointCosts: older }
    const old = await open()
    expect(button(old)).toBeUndefined()
    old.unmount()

    current = { ...status, userPoint: 3 }
    const poor = await open()
    await vi.waitFor(() => expect(poor.text()).toContain("15pt 필요"))
    expect(button(poor)!.attributes("disabled")).toBeDefined()
    poor.unmount()
  })

  it("fetches both pages and replaces the introduction of the previous product", async () => {
    const editor = useEditorStore()
    editor.deal.officialUrl = "https://maker.example/one"
    const page = { title: "One", description: "", image: "", siteName: "Shop", price: 0, currency: "" }
    pages = { [longLink]: { ...page, url: cleanLink, price: 80, originalPrice: 100, currency: "USD" }, "https://maker.example/one": { ...page, url: "https://maker.example/one", title: "공식 One" } }
    const wrapper = await open()
    const fetchButton = wrapper.findAll("button").find((item) => item.text().includes("정보 불러오기"))!
    await fetchButton.trigger("click")
    await vi.waitFor(() => expect(editor.deal.previewTitle).toBe("공식 One"))
    expect(editor.deal).toMatchObject({ url: cleanLink, price: 80, originalPrice: 100, currency: "USD", shop: "Shop" })

    // 공식 페이지가 막혀 있으면 판매 페이지에서 읽은 내용만 쓴다.
    pages = { [cleanLink]: { ...page, url: cleanLink, title: "Two" } }
    await vi.waitFor(() => expect(fetchButton.attributes("disabled")).toBeUndefined())
    await fetchButton.trigger("click")
    await vi.waitFor(() => expect(editor.deal.previewTitle).toBe("Two"))
    expect(editor.deal.price).toBe(80)
    wrapper.unmount()
  })

  it("keeps what the author wrote and never mixes currencies", () => {
    const typed = { ...emptyDeal(), price: 300, currency: "USD" }
    expect(fillPrice(typed, { price: 374400, originalPrice: 748703, currency: "KRW" })).toEqual([])
    expect(typed).toMatchObject({ price: 300, originalPrice: 0, currency: "USD" })

    const page = { url: "", title: "공식", description: "", image: "", siteName: "Maker", price: 500, currency: "USD" }
    const deal = emptyDeal()
    fillFromPages(deal, { ...page, title: "판매", siteName: "Shop", price: 400, affiliate: true }, page)
    expect(deal).toMatchObject({ price: 400, originalPrice: 500, currency: "USD", shop: "Shop", previewTitle: "공식", affiliate: true })
    expect(highlightsHtml([" ", ""])).toBe("")
  })

  it("keeps an address the author changed or marked as an affiliate link", () => {
    const sent = { url: longLink, officialUrl: "" }
    const changed = { ...emptyDeal(), url: "https://other.example" }
    applyCleanLinks(changed, sent, { url: cleanLink })
    expect(changed.url).toBe("https://other.example")
    const affiliate = { ...emptyDeal(), url: longLink, affiliate: true }
    applyCleanLinks(affiliate, sent, { url: cleanLink, affiliate: false })
    expect(affiliate.url).toBe(longLink)
  })
})
