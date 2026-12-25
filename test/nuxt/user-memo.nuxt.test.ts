import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { readBody } from "h3"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import DealIntro from "../../app/components/deal/DealIntro.vue"
import UserMemo from "../../app/components/user/UserMemo.vue"
import UserMemoCard from "../../app/components/user/UserMemoCard.vue"
import UserMemoDialog from "../../app/components/user/UserMemoDialog.vue"
import { emptyDeal, type DealInfo } from "../../app/types/deal"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const saved: Record<string, unknown>[] = []
let requests = 0
registerEndpoint("/api/auth/user/memos", () => {
  requests++
  return ok([{ userUid: 9, name: "새이름", firstName: "옛이름", memo: "거래 &lt;주의&gt;", updated: 1 }])
})
registerEndpoint("/api/auth/user/memo", {
  method: "PUT",
  handler: async (event) => {
    const body = await readBody(event)
    saved.push(body)
    return ok({ userUid: body.targetUserUid, name: "새이름", firstName: body.memo ? "옛이름" : "", memo: body.memo, updated: 2 })
  },
})
registerEndpoint("/api/board/view", () => ({ success: false, error: "post does not belong to this board", code: 4, result: null }))

describe("member memos", () => {
  let auth: ReturnType<typeof useAuthStore>
  let before = 0
  const user = { uid: 9, name: "새이름" }
  beforeAll(() => {
    auth = useAuthStore()
    before = auth.user.uid
  })
  beforeEach(() => (auth.user.uid = 3))
  afterAll(() => (auth.user.uid = before))

  it("follows a member who changed their name and loads only once", async () => {
    const first = await mountSuspended(UserMemo, { props: { user } })
    await vi.waitFor(() => expect(first.text()).toBe("거래 <주의>"))
    expect(first.get("span").attributes("title")).toContain("메모할 때 이름: 옛이름")
    expect(first.find("button").exists()).toBe(false)
    const second = await mountSuspended(UserMemo, { props: { user: { uid: 9, name: "또 바꾼 이름" } } })
    expect(second.text()).toBe("거래 <주의>")
    const stranger = await mountSuspended(UserMemo, { props: { user: { uid: 10, name: "다른 회원" } } })
    expect(stranger.text()).toBe("")
    await flushPromises()
    expect(requests).toBe(1)
    for (const wrapper of [first, second, stranger]) wrapper.unmount()
  })

  it("is hidden from guests and on the member's own name", async () => {
    const mine = await mountSuspended(UserMemo, { props: { user: { uid: 3, name: "나" }, editable: true } })
    expect(mine.find("button").exists()).toBe(false)
    mine.unmount()
    auth.user.uid = 0
    const guest = await mountSuspended(UserMemo, { props: { user, editable: true } })
    expect(guest.find("button").exists()).toBe(false)
    guest.unmount()
  })

  it("edits and deletes a memo", async () => {
    const memo = await mountSuspended(UserMemo, { props: { user, editable: true } })
    const card = await mountSuspended(UserMemoCard)
    const dialog = await mountSuspended(UserMemoDialog, { attachTo: document.body })
    await vi.waitFor(() => expect(card.text()).toContain("옛이름"))
    await memo.get("button").trigger("click")
    const input = await vi.waitFor(() => {
      const found = document.querySelector<HTMLInputElement>('input[maxlength="100"]')
      expect(found?.value).toBe("거래 <주의>")
      return found!
    })
    input.value = "고친 메모"
    input.dispatchEvent(new Event("input"))
    await flushPromises()
    input.form!.dispatchEvent(new Event("submit", { cancelable: true }))
    await vi.waitFor(() => expect(memo.text()).toBe("고친 메모"))
    expect(saved[0]).toEqual({ targetUserUid: 9, memo: "고친 메모" })

    await memo.get("button").trigger("click")
    await useUserMemoStore().save("")
    await vi.waitFor(() => expect(memo.text()).toBe(""))
    expect(card.text()).toBe("")
    for (const wrapper of [memo, card, dialog]) wrapper.unmount()
  })
})

describe("post pages", () => {
  it("answers a missing post with 404 instead of an empty post", async () => {
    await expect(useBoardStore().getInitView("deal", 99999)).rejects.toMatchObject({ statusCode: 404 })
  })

  it("calls the introduction official only when an official page is linked", async () => {
    const deal = { ...emptyDeal(), previewTitle: "One", checked: 0, closed: false, ended: false, discountRate: 0 } as DealInfo
    const plain = await mountSuspended(DealIntro, { props: { deal } })
    expect(plain.text()).toContain("제품 소개")
    expect(plain.text()).not.toContain("공식 소개")
    const official = await mountSuspended(DealIntro, { props: { deal: { ...deal, officialUrl: "https://maker.example" } } })
    expect(official.text()).toContain("공식 소개")
    plain.unmount()
    official.unmount()
  })
})
