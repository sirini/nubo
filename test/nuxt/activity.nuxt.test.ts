import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { flushPromises } from "@vue/test-utils"
import { readBody } from "h3"
import { afterAll, beforeAll, beforeEach, describe, expect, it, vi } from "vitest"
import DealFields from "../../app/components/deal/DealFields.vue"
import DealPanel from "../../app/components/deal/DealPanel.vue"
import UserDailyButton from "../../app/components/user/UserDailyButton.vue"
import UserDailyPanel from "../../app/components/user/UserDailyPanel.vue"
import UserKeywordCard from "../../app/components/user/UserKeywordCard.vue"
import WithdrawnMembers from "../../app/skins/nubo-minimal-admin/components/WithdrawnMembers.vue"
import { emptyDeal, type DealInfo } from "../../app/types/deal"
import { NOTI_DEAL_CLOSED, NOTI_KEYWORD, NOTI_LEVEL_UP, type NotificationItem } from "../../app/types/home"
import type { DailyStatus } from "../../app/types/reward"
import { getNotificationPresentation, getNotificationTarget } from "../../app/utils/notification"

const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const daily = (over: Partial<DailyStatus> = {}): DailyStatus => ({
  progress: {
    point: 120, level: 2, currentLevelPoint: 50, nextLevel: 3, nextLevelPoint: 150, progressPercent: 70, pointsToNextLevel: 30, maxAutoLevel: 8, history: [],
    experience: 120, perks: [{ key: "affiliate", level: 3, boardId: "", boardName: "", remaining: 30 }],
  },
  checkedIn: false, streak: 6, bestStreak: 9, totalDays: 20, streakBonusDays: 7, checkinPoint: 5, streakBonusPoint: 20,
  missions: [
    { key: "comment", count: 1, target: 2, point: 5, done: false },
    { key: "post", count: 0, target: 1, point: 0, done: false },
  ],
  awarded: 0, ...over,
})
const deal = (over: Partial<DealInfo> = {}) =>
  ({ ...emptyDeal(), url: "https://shop.example/a", price: 1000, checked: 0, closed: false, ended: false, discountRate: 0, reports: 0, reported: false, ...over }) as DealInfo
const sent: { path: string; body: unknown }[] = []
const record = (path: string, reply: (body: Record<string, unknown>) => unknown) => async (event: Parameters<typeof readBody>[0]) => {
  const body = await readBody(event)
  sent.push({ path, body })
  return ok(reply(body))
}
let status = daily()
registerEndpoint("/api/auth/user/daily", () => ok(status))
registerEndpoint("/api/auth/user/checkin", { method: "POST", handler: record("checkin", () => (status = daily({ checkedIn: true, streak: 7, awarded: 25 }))) })
registerEndpoint("/api/auth/user/keywords", { method: "PUT", handler: record("keywords", (body) => body.keywords) })
registerEndpoint("/api/auth/user/keywords", { method: "GET", handler: () => ok(["키보드"]) })
registerEndpoint("/api/editor/deal/report", { method: "POST", handler: record("report", () => ({ reports: 3, closed: true })) })
registerEndpoint("/api/editor/deal/duplicate", {
  method: "POST",
  handler: record("duplicate", () => [{ boardId: "deal", postUid: 90, title: "이미 있는 글", price: 1000, currency: "KRW", created: 1, ended: true }]),
})
const member = { uid: 4, userUid: 31, email: "gone@example.com", name: "떠난 회원", signup: 1, withdrawn: 2 }
registerEndpoint("/api/admin/user/withdrawn", () => ok({ items: [member], total: 1 }))
registerEndpoint("/api/admin/user/withdrawn/4", { method: "GET", handler: () => ok({ ...member, records: { signins: [1] } }) })
registerEndpoint("/api/admin/user/withdrawn/4", { method: "DELETE", handler: () => { sent.push({ path: "withdrawn", body: null }); return ok(null) } })

describe("community activity", () => {
  let auth: ReturnType<typeof useAuthStore>
  let before: Record<string, unknown> = {}
  beforeAll(() => {
    auth = useAuthStore()
    before = { ...auth.user }
  })
  beforeEach(() => {
    Object.assign(auth.user, { uid: 3, level: 2 })
    sent.length = 0
  })
  afterAll(() => Object.assign(auth.user, before))

  it("checks in once and shows the streak in the header", async () => {
    const button = await mountSuspended(UserDailyButton)
    await vi.waitFor(() => expect(button.text()).toContain("6"))
    const panel = await mountSuspended(UserDailyPanel, { props: { status } })
    expect(panel.text()).toContain("레벨 3부터 할 수 있는 일: 제휴 링크 올리기 (30pt 남음)")
    expect(panel.text()).toContain("1/2")
    // 포인트를 0으로 끈 활동은 보이지 않는다.
    expect(panel.text()).not.toContain("글 하나 올리기")
    await panel.findAll("button").find((item) => item.text().includes("5pt"))!.trigger("click")
    await vi.waitFor(() => expect(button.text()).toContain("7"))
    expect(sent.map((item) => item.path)).toEqual(["checkin"])
    await panel.setProps({ status })
    expect(panel.text()).toContain("오늘 출석 완료")
    expect(panel.findAll("ol li.bg-primary")).toHaveLength(7)
    panel.unmount()
    button.unmount()
  })

  it("adds and removes interest keywords", async () => {
    const card = await mountSuspended(UserKeywordCard)
    await vi.waitFor(() => expect(card.text()).toContain("키보드"))
    await card.get("input").setValue("렌즈")
    await card.get("form").trigger("submit")
    await vi.waitFor(() => expect(card.text()).toContain("렌즈"))
    await card.get('button[aria-label="키보드 알림 지우기"]').trigger("click")
    await vi.waitFor(() => expect(card.findAll("li")).toHaveLength(1))
    expect(sent.map((item) => item.body)).toEqual([{ keywords: ["키보드", "렌즈"] }, { keywords: ["렌즈"] }])
    card.unmount()
  })

  it("lets readers report an ended deal and tells the author", async () => {
    const props = { boardUid: 1, postUid: 90, canManage: false }
    const panel = await mountSuspended(DealPanel, { props: { ...props, deal: deal() } })
    await panel.findAll("button").find((item) => item.text().includes("품절·종료됐어요"))!.trigger("click")
    await vi.waitFor(() => expect(panel.emitted("reported")).toEqual([[{ reports: 3, closed: true }]]))
    expect(sent[0]?.body).toEqual({ boardUid: 1, postUid: 90 })
    panel.unmount()
    const author = await mountSuspended(DealPanel, { props: { ...props, canManage: true, deal: deal({ reports: 2 }) } })
    expect(author.text()).toContain("회원 2명이 끝난 것 같다고 알렸습니다")
    expect(author.text()).not.toContain("품절·종료됐어요")
    author.unmount()
    const old = await mountSuspended(DealPanel, { props: { ...props, deal: deal({ reports: undefined, reported: undefined }) } })
    expect(old.text()).not.toContain("품절·종료됐어요")
    old.unmount()
  })

  it("points out an already shared link and the affiliate level while writing", async () => {
    const editor = useEditorStore()
    editor.deal = { ...emptyDeal(), url: "https://shop.example/a" }
    editor.affiliateMinLevel = 3
    const wrapper = await mountSuspended(DealFields)
    await vi.waitFor(() => expect(wrapper.text()).toContain("이미 있는 글"), 3000)
    expect(wrapper.text()).toContain("제휴 링크는 레벨 3부터")
    auth.user.level = 3
    await flushPromises()
    expect(wrapper.text()).not.toContain("제휴 링크는 레벨 3부터")
    editor.affiliateMinLevel = 0
    editor.deal = emptyDeal()
    wrapper.unmount()
  })

  it("asks again before deleting a withdrawn member record", async () => {
    const wrapper = await mountSuspended(WithdrawnMembers, { attachTo: document.body })
    await vi.waitFor(() => expect(wrapper.text()).toContain("떠난 회원"))
    await wrapper.findAll("button").find((item) => item.text() === "기록 보기")!.trigger("click")
    const remove = await vi.waitFor(() => {
      const found = [...document.querySelectorAll("button")].find((item) => item.textContent?.trim() === "기록 삭제")
      expect(found).toBeTruthy()
      return found!
    })
    expect(document.body.textContent).toContain("회원 번호 31번")
    remove.click()
    await flushPromises()
    expect(sent).toHaveLength(0)
    expect(document.body.textContent).toContain("되돌릴 수 없습니다")
    remove.click()
    await vi.waitFor(() => expect(sent).toHaveLength(1))
    wrapper.unmount()
  })

  it("does not name another member in notifications about my own activity", () => {
    const item = (type: NotificationItem["type"]) =>
      ({ uid: 1, fromUser: { uid: 3, name: "나", profile: "" }, type, id: "deal", boardType: 5, postUid: 90, checked: false, timestamp: 1 }) as NotificationItem
    expect(getNotificationPresentation(NOTI_DEAL_CLOSED).own).toBe(true)
    expect(getNotificationPresentation(NOTI_KEYWORD).own).toBeUndefined()
    expect(getNotificationTarget(item(NOTI_KEYWORD))).toBe("/board/deal/90")
    expect(getNotificationTarget({ ...item(NOTI_LEVEL_UP), id: "", postUid: 0 })).toBe("/user/3")
  })
})
