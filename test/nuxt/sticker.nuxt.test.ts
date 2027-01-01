import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { readBody } from "h3"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import SpotlightSection from "../../app/components/board/SpotlightSection.vue"
import PostFollowUp from "../../app/components/board/view/PostFollowUp.vue"
import CommentNode from "../../app/components/comment/CommentNode.vue"
import StickerPicker from "../../app/components/sticker/StickerPicker.vue"
import StickerSubmitForm from "../../app/components/sticker/StickerSubmitForm.vue"
import UserReminderCard from "../../app/components/user/UserReminderCard.vue"
import StickerPage from "../../app/pages/sticker.vue"
import { nuboViewKey, type NuboViewContext } from "../../app/providers/contexts/view"
import AdminSticker from "../../app/skins/nubo-minimal-admin/Sticker.vue"
import { COMMENT_RESULT } from "../../app/types/comment"
import { NOTI_REMINDER, NOTI_SPOTLIGHT, NOTI_STICKER_REVIEWED, type NotificationItem } from "../../app/types/home"
import type { StickerPack, StickerStatus } from "../../app/types/sticker"
import { getNotificationPresentation, getNotificationTarget } from "../../app/utils/notification"
import { hideStickers, withSticker } from "../../app/utils/sticker"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const path = (uid: number) => `/upload/stickers/2026/12/25/${uid}.webp`
const pack = (uid: number, over: Partial<StickerPack> = {}): StickerPack => ({
  uid, name: `묶음 ${uid}`, description: "", status: 1, reason: "", created: 1, writer: { uid: 9, name: "그린이", profile: "" }, holders: 2, owned: false,
  stickers: [1, 2, 3, 4, 5, 6].map((index) => ({ uid: uid * 10 + index, path: path(uid * 10 + index) })), ...over,
})
const rule = { enabled: true, minLevel: 2, price: 50, creatorPoint: 20 }
const sent: { path: string; body: unknown }[] = []
const record = (name: string, reply: (body: Record<string, unknown>) => unknown) => async (event: Parameters<typeof readBody>[0]) => {
  const body = await readBody(event)
  sent.push({ path: name, body })
  return ok(reply(body))
}
let owned = [pack(1)]
let followUp = { remindAt: 0, spotlightEnds: 0, canSpotlight: true, canManage: false }
registerEndpoint("/api/sticker/mine", () => ok({ ...rule, owned, made: [pack(3, { status: 2, reason: "출처를 알 수 없습니다" })] }))
registerEndpoint("/api/sticker/list", () => ok({ ...rule, items: [pack(1), pack(2), pack(5, { builtIn: true, owned: true, writer: { uid: 0, name: "", profile: "" } })], total: 3 }))
registerEndpoint("/api/sticker/acquire", { method: "POST", handler: record("acquire", () => { owned = [pack(1), pack(2)]; return true }) })
registerEndpoint("/api/admin/sticker/list", () => ok({ ...rule, items: [pack(4, { status: 0 })], total: 1 }))
registerEndpoint("/api/admin/sticker/review", { method: "PATCH", handler: record("review", () => null) })
registerEndpoint("/api/board/followup", () => ok(followUp))
registerEndpoint("/api/board/reminder", { method: "PUT", handler: record("reminder", () => null) })
registerEndpoint("/api/board/spotlight", { method: "PUT", handler: record("spotlight", () => (followUp = { ...followUp, canSpotlight: false, spotlightEnds: Date.now() + 1000 })) })
registerEndpoint("/api/board/reminder/list", () => ok([{ postUid: 7, boardId: "talk", title: "나중에 볼 글", remindAt: 5 }]))
registerEndpoint("/api/home/spotlight", () => ok([{ uid: 7, id: "talk", title: "묻힌 글", cover: "", submitted: 1, writer: { uid: 9, name: "글쓴이" } }]))

const findButton = (root: ParentNode, text: string) =>
  [...root.querySelectorAll<HTMLElement>("button, a, [role=menuitem]")].find((item) => item.textContent?.includes(text))

describe("stickers and follow up", () => {
  let auth: ReturnType<typeof useAuthStore>
  let store: ReturnType<typeof useStickerStore>
  let before: Record<string, unknown> = {}
  beforeAll(() => {
    auth = useAuthStore()
    store = useStickerStore()
    before = { ...auth.user }
  })
  beforeEach(async () => {
    Object.assign(auth.user, { uid: 3, level: 2, point: 100 })
    sent.length = 0
    localStorage.clear()
    store.clear()
    store.setHidden(false)
  })
  afterAll(() => Object.assign(auth.user, before))

  it("builds the same comment the server stores", () => {
    const sticker = { uid: 11, path: path(11) }
    const image = `<p><img class="nubo-sticker" src="${path(11)}" alt="[이모티콘]"></p>`
    expect(withSticker("<p></p>", sticker)).toBe(image)
    expect(withSticker("<p>ㅋㅋ</p>", sticker)).toBe(`<p>ㅋㅋ</p>${image}`)
    expect(withSticker(`<blockquote>${image}</blockquote><p>답글</p>`, sticker)).toBe(`<blockquote><p></p></blockquote><p>답글</p>${image}`)
    expect(withSticker("<p>그대로</p>", null)).toBe("<p>그대로</p>")
    expect(hideStickers(`<p>글</p>${image}<img src="/upload/images/a.webp">`)).toBe('<p>글</p><p>[이모티콘]</p><img src="/upload/images/a.webp">')
  })

  it("picks a sticker, shows it next to the button and remembers it", async () => {
    const picker = await mountSuspended(StickerPicker, { attachTo: document.body })
    await vi.waitFor(() => expect(picker.text()).toContain("이모티콘"))
    await picker.get("button").trigger("click")
    await vi.waitFor(() => expect(document.body.querySelectorAll('button[aria-label^="묶음 1 "]')).toHaveLength(6))
    document.body.querySelector<HTMLElement>('button[aria-label="묶음 1 2번 고르기"]')!.click()
    await vi.waitFor(() => expect(picker.find(`img[src="${path(12)}"]`).exists()).toBe(true))
    expect(store.selected?.uid).toBe(12)
    expect(store.recent.map((sticker) => sticker.uid)).toEqual([12])
    await picker.get('button[aria-label="고른 이모티콘 빼기"]').trigger("click")
    expect(store.selected).toBeNull()
    picker.unmount()
  })

  it("replaces stickers with text for members who hide them", async () => {
    const comment = { ...structuredClone(COMMENT_RESULT), uid: 5, content: withSticker("<p></p>", { uid: 11, path: path(11) }) }
    const node = await mountSuspended(CommentNode, {
      props: { node: { comment, children: [], replyTo: null }, depth: 0 },
      global: { provide: { [nuboViewKey as symbol]: { isLoggedIn: computed(() => false), config: computed(() => ({})), commentRights: () => ({ own: false, modify: false, remove: false }) } as unknown as NuboViewContext } },
    })
    expect(node.find(`.nubo-comment img[src="${path(11)}"]`).exists()).toBe(true)
    store.setHidden(true)
    await nextTick()
    expect(node.find(".nubo-comment img").exists()).toBe(false)
    expect(node.get(".nubo-comment").text()).toBe("[이모티콘]")
    node.unmount()
  })

  it("lists packs, spends points once and shows the review result", async () => {
    const page = await mountSuspended(StickerPage, { route: "/sticker" })
    await store.load(true)
    await vi.waitFor(() => expect(page.text()).toContain("출처를 알 수 없습니다"))
    expect(page.text()).toContain("거절됨")
    expect(page.text()).toContain("기본 제공")
    expect(page.text()).not.toContain("탈퇴한 회원")
    const get = page.findAll("button").filter((button) => button.text().includes("50pt로 받기"))
    expect(get).toHaveLength(1)
    await get[0]!.trigger("click")
    await vi.waitFor(() => expect(page.findAll("button").some((button) => button.text().includes("50pt로 받기"))).toBe(false))
    expect(sent).toEqual([{ path: "acquire", body: { uid: 2 } }])
    expect(auth.user.point).toBe(50)
    page.unmount()
  })

  it("asks for enough images and consent before sending", async () => {
    // happy-dom의 File은 Node의 createObjectURL이 받지 않는다.
    const create = vi.spyOn(URL, "createObjectURL").mockReturnValue("blob:test")
    const revoke = vi.spyOn(URL, "revokeObjectURL").mockReturnValue(undefined)
    const form = await mountSuspended(StickerSubmitForm, { props: { rule } })
    expect(form.text()).toContain("20pt")
    await form.get("#sticker-name").setValue("고양이")
    expect(form.get('button[type="submit"]').attributes("disabled")).toBeDefined()
    const input = form.get<HTMLInputElement>("#sticker-images")
    Object.defineProperty(input.element, "files", { configurable: true, writable: true, value: [1, 2, 3].map((index) => new File(["x"], `${index}.png`, { type: "image/png" })) })
    await input.trigger("change")
    expect(form.findAll("li")).toHaveLength(3)
    expect(form.get('button[type="submit"]').attributes("disabled")).toBeDefined()
    await form.get('[role="checkbox"]').trigger("click")
    expect(form.get('button[type="submit"]').attributes("disabled")).toBeUndefined()
    form.unmount()
    expect(revoke).toHaveBeenCalledTimes(3)
    create.mockRestore()
    revoke.mockRestore()
  })

  it("lets an administrator approve or decline with a reason", async () => {
    const admin = await mountSuspended(AdminSticker, { attachTo: document.body })
    await vi.waitFor(() => expect(admin.text()).toContain("묶음 4"))
    findButton(admin.element, "공개하기")!.click()
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ path: "review", body: { uid: 4, status: 1 satisfies StickerStatus, reason: "" } }))
    await vi.waitFor(() => expect(findButton(admin.element, "거절하기")?.hasAttribute("disabled")).toBe(false))
    findButton(admin.element, "거절하기")!.click()
    await vi.waitFor(() => expect(document.querySelector("#sticker-reason")).toBeTruthy())
    const reason = document.querySelector<HTMLInputElement>("#sticker-reason")!
    reason.value = "출처 확인 필요"
    reason.dispatchEvent(new Event("input"))
    await nextTick()
    reason.closest("form")!.dispatchEvent(new Event("submit", { cancelable: true }))
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ path: "review", body: { uid: 4, status: 2, reason: "출처 확인 필요" } }))
    admin.unmount()
  })

  it("sets a reminder and brings a post back from the post menu", async () => {
    const ends = Date.now() + 10 * 86_400_000
    const menu = await mountSuspended(PostFollowUp, {
      attachTo: document.body,
      global: { provide: { [nuboViewKey as symbol]: { isAdmin: computed(() => false), isWriter: computed(() => false), view: computed(() => ({ post: { uid: 7, deal: { ends } } })) } as unknown as NuboViewContext } },
    })
    const openMenu = async () => {
      await menu.get("[aria-haspopup=menu]").trigger("keydown", { key: "Enter" })
      await vi.waitFor(() => expect(findButton(document.body, "내일 이 시간")).toBeTruthy())
    }
    await openMenu()
    findButton(document.body, "구매 기간이 끝나기 하루 전")!.click()
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ path: "reminder", body: { postUid: 7, remindAt: ends - 86_400_000 } }))
    await openMenu()
    findButton(document.body, "첫 화면에 다시 소개하기")!.click()
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ path: "spotlight", body: { postUid: 7, on: true } }))
    menu.unmount()
  })

  it("shows saved reminders and introduced posts", async () => {
    const card = await mountSuspended(UserReminderCard)
    await vi.waitFor(() => expect(card.text()).toContain("나중에 볼 글"))
    await card.get("button").trigger("click")
    await vi.waitFor(() => expect(sent.at(-1)).toEqual({ path: "reminder", body: { postUid: 7, remindAt: 0 } }))
    const section = await mountSuspended(SpotlightSection)
    await vi.waitFor(() => expect(section.text()).toContain("묻힌 글"))
    expect(section.get("a").attributes("href")).toBe("/board/talk/7")
  })

  it("opens the right page from the new notifications", () => {
    const noti = (type: NotificationItem["type"]) => ({ uid: 1, type, id: "talk", postUid: 7, fromUser: { uid: 3, name: "", profile: "" } }) as NotificationItem
    expect(getNotificationTarget(noti(NOTI_REMINDER))).toBe("/board/talk/7")
    expect(getNotificationTarget(noti(NOTI_SPOTLIGHT))).toBe("/board/talk/7")
    expect(getNotificationTarget(noti(NOTI_STICKER_REVIEWED))).toBe("/sticker")
    for (const type of [NOTI_REMINDER, NOTI_SPOTLIGHT, NOTI_STICKER_REVIEWED]) expect(getNotificationPresentation(type).own).toBe(true)
  })
})
