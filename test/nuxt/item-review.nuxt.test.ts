import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { getQuery, readBody } from "h3"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import ItemReviews from "../../app/components/item/ItemReviews.vue"
import ItemShelf from "../../app/components/item/ItemShelf.vue"
import type { ItemReview } from "../../app/types/item"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const kind = { uid: 1, name: "카메라", attributes: [], questions: [{ name: "쓰는 곳", options: ["집", "R&amp;D 실"] }], itemCount: 2 }
const link = (uid: number, name: string) => ({ uid, slug: `item-${uid}`, name, brand: "Acme", image: "" })
const item = { ...link(5, "One"), kind: { uid: 1, name: "카메라" } }
const review = (change: Partial<ItemReview>): ItemReview => ({
  uid: 1, item: link(5, "One"), kind: item.kind, pending: false, writer: { uid: 2, name: "둘", profile: "" }, status: 0, satisfaction: 4,
  bought: "2025-03", detail: "", reason: "작고 &lt;가벼워서&gt;", good: "", bad: "", answers: [{ name: "쓰는 곳", options: ["R&amp;D 실"] }], created: 1, modified: 1, ...change,
})
const summary = (count: number) => ({ count, using: 1, rated: count, average: 3.5, answers: count ? [{ question: "쓰는 곳", answer: "집", count: 1 }, { question: "쓰는 곳", answer: "R&amp;D 실", count: 3 }] : [] })

let listed: { summary: ReturnType<typeof summary>; items: ItemReview[] }
let own: ItemReview | null
let ownFails = false
const queries: Record<string, unknown>[] = []
const saved: Record<string, unknown>[] = []
const removed: unknown[] = []
registerEndpoint("/api/item/kinds", () => ok([kind]))
registerEndpoint("/api/item/list", () => ok({ total: 1, items: [{ ...item, summary: "", officialUrl: "", attributes: [], status: 0, postCount: 0, modified: 1 }] }))
registerEndpoint("/api/item/reviews", (event) => {
  queries.push(getQuery(event))
  return ok(listed)
})
registerEndpoint("/api/item/review", () => (ownFails ? { success: false, error: "broken", code: 1, result: null } : ok(own)))
registerEndpoint("/api/item/review", { method: "PUT", handler: async (event) => { saved.push(await readBody(event)); return ok(review({})) } })
registerEndpoint("/api/item/review", { method: "DELETE", handler: async (event) => { removed.push(await readBody(event)); return ok(null) } })
registerEndpoint("/api/auth/user/memos", () => ok([]))

const button = (text: string, root: ParentNode = document) =>
  [...root.querySelectorAll("button")].find((found) => found.textContent?.trim() === text)

describe("item reviews", () => {
  let auth: ReturnType<typeof useAuthStore>
  let before = 0
  beforeAll(() => { auth = useAuthStore(); before = auth.user.uid })
  beforeEach(() => {
    auth.user.uid = 3
    own = null
    ownFails = false
    listed = { summary: summary(2), items: [review({}), review({ uid: 2, writer: { uid: 3, name: "나", profile: "" }, status: 1, satisfaction: 0, bought: "2024", reason: "", good: "&quot;조용&quot;" })] }
    clearNuxtData()
    for (const list of [queries, saved, removed]) list.length = 0
  })
  afterAll(() => (auth.user.uid = before))

  it("summarises reviews and offers the right actions on each", async () => {
    const wrapper = await mountSuspended(ItemReviews, { props: { item } })
    const text = wrapper.text()
    for (const part of ["2명이 써 봤고 1명이 지금 쓰고 있습니다", "만족도 3.5 / 5", "R&D 실 3, 집 1", "쓰는 중, 2025년 3월에 삼", "만족", "작고 <가벼워서>", "예전에 씀, 2024년에 삼", '"조용"']) expect(text).toContain(part)
    const [other, mine] = wrapper.findAll("article")
    expect(other!.text()).toContain("신고")
    expect(other!.text()).not.toContain("삭제")
    expect(mine!.text()).toContain("삭제")
    expect(mine!.text()).not.toContain("신고")
    expect(queries[0]).toMatchObject({ itemUid: "5" })
    wrapper.unmount()
  })

  it("writes a review with the answers the site asks for", async () => {
    listed = { summary: summary(0), items: [] }
    const wrapper = await mountSuspended(ItemReviews, { props: { item }, attachTo: document.body })
    expect(wrapper.text()).toContain("첫 후기를 남겨 주세요")
    button("나도 써 봤어요")!.click()
    await vi.waitFor(() => expect(button("R&D 실")).toBeTruthy())
    button("예전에 씀")!.click()
    button("아주 만족")!.click()
    button("집")!.click()
    button("R&D 실")!.click()
    button("집")!.click()
    const area = document.querySelector<HTMLTextAreaElement>("#item-review-good")!
    area.value = "조용하다"
    area.dispatchEvent(new Event("input"))
    await flushPromises()
    area.form!.dispatchEvent(new Event("submit", { cancelable: true }))
    await vi.waitFor(() => expect(saved).toHaveLength(1))
    expect(saved[0]).toEqual({ itemUid: 5, status: 1, satisfaction: 5, bought: "", detail: "", reason: "", good: "조용하다", bad: "", answers: [{ name: "쓰는 곳", options: ["R&D 실"] }] })
    await vi.waitFor(() => expect(queries).toHaveLength(2))
    wrapper.unmount()
  })

  it("keeps every earlier answer when a review is edited, and never opens blank over one it could not load", async () => {
    own = review({ detail: "35mm", good: "&quot;조용&quot;" })
    const wrapper = await mountSuspended(ItemReviews, { props: { item }, attachTo: document.body })
    button("나도 써 봤어요")!.click()
    const detail = await vi.waitFor(() => {
      const found = document.querySelector<HTMLInputElement>("#item-review-detail")
      expect(found?.value).toBe("35mm")
      return found!
    })
    detail.form!.dispatchEvent(new Event("submit", { cancelable: true }))
    await vi.waitFor(() => expect(saved).toHaveLength(1))
    expect(saved[0]).toEqual({ itemUid: 5, status: 0, satisfaction: 4, bought: "2025-03", detail: "35mm", reason: "작고 <가벼워서>", good: '"조용"', bad: "", answers: [{ name: "쓰는 곳", options: ["R&D 실"] }] })
    await vi.waitFor(() => expect(document.querySelector("#item-review-detail")).toBeNull())

    ownFails = true
    button("나도 써 봤어요")!.click()
    await flushPromises()
    await vi.waitFor(() => expect(document.querySelector('[role="dialog"]')).toBeNull())
    expect(saved).toHaveLength(1)
    wrapper.unmount()
  })

  it("shows a shelf with an add button only to its owner", async () => {
    listed = { summary: summary(1), items: [review({ item: link(7, "Mine"), pending: true })] }
    const mine = await mountSuspended(ItemShelf, { props: { user: { uid: 3, name: "나" } } })
    for (const part of ["내가 써 본 아이템", "아이템 추가", "Acme Mine", "승인 전, 나에게만 보임"]) expect(mine.text()).toContain(part)
    expect(mine.find('a[href="/item/item-7"]').exists()).toBe(false)
    mine.unmount()
    const other = await mountSuspended(ItemShelf, { props: { user: { uid: 2, name: "둘" } } })
    expect(other.text()).toContain("써 본 아이템")
    expect(other.text()).not.toContain("아이템 추가")
    other.unmount()
    listed = { summary: summary(0), items: [] }
    clearNuxtData()
    const empty = await mountSuspended(ItemShelf, { props: { user: { uid: 2, name: "둘" } } })
    expect(empty.text()).toBe("")
    empty.unmount()
  })

  // 확인 창은 닫힌 다음에 confirm을 보낸다. 닫힐 때 번호를 비우면 0번 후기를 지우려 한다.
  it("removes the review that was chosen", async () => {
    const list = await mountSuspended(ItemReviews, { props: { item } })
    try {
      await vi.waitFor(() => expect(button("삭제", list.element as HTMLElement)).toBeDefined())
      button("삭제", list.element as HTMLElement)!.click()
      await vi.waitFor(() => expect(document.querySelector("[role=alertdialog]")).not.toBeNull())
      button("삭제", document.querySelector("[role=alertdialog]")!)!.click()
      await vi.waitFor(() => expect(removed).toHaveLength(1))
      expect(removed).toEqual([{ uid: 2 }])
    } finally {
      list.unmount()
    }
  })
})
