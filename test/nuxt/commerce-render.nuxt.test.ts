import { mountSuspended, registerEndpoint } from "@nuxt/test-utils/runtime"
import { readBody } from "h3"
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest"
import { flushPromises } from "@vue/test-utils"
import ItemPage from "../../app/pages/item/[slug].vue"
import ItemPicker from "../../app/components/item/ItemPicker.vue"
import ItemList from "../../app/pages/item/index.vue"
import MyTrades from "../../app/pages/trade/index.vue"
import { nuboViewKey, type NuboViewContext } from "../../app/providers/contexts/view"
import AdminItem from "../../app/skins/nubo-minimal-admin/Item.vue"
import ReportContext from "../../app/skins/nubo-minimal-admin/components/ReportContext.vue"
import DealView from "../../app/skins/nubo-minimal-deal/DealView.vue"
import TradeView from "../../app/skins/nubo-minimal-trade/TradeView.vue"
import type { AdminReportItem } from "../../app/types/admin"
import { BOARD_VIEW_RESULT, type BoardViewResult } from "../../app/types/board"
import { emptyDeal } from "../../app/types/deal"
import type { TradeContract, TradeViewResult } from "../../app/types/trade"

const writer = { uid: 2, name: "판매자", profile: "", signature: "" }
const item = {
  uid: 5, slug: "acme-one", name: "One", brand: "Acme", image: "", kind: { uid: 1, name: "카메라" }, summary: "소개 &lt;글&gt;",
  officialUrl: "https://example.com/one", attributes: [{ name: "무게", value: "1kg" }], status: 0, postCount: 3, modified: 1,
}
const kind = { uid: 1, name: "카메라", attributes: ["무게"], itemCount: 1 }
const ok = (result: unknown) => ({ success: true, error: "", code: 0, result })
const contract = {
  uid: 9, postUid: 7, sellerUid: 2, buyerUid: 3, status: 0, created: 1, confirmed: 0, partner: writer, title: "렌즈 팝니다", boardId: "market",
  reviewDeadline: 1, canReview: false, myReview: null, partnerReview: null,
} as unknown as TradeContract
const sent: Record<string, unknown>[] = []

registerEndpoint("/api/item/view", () =>
  ok({ item, counts: { talk: 1, deal: 1 }, used: { currency: "KRW", count: 2, min: 1000, avg: 1500.4, max: 2000 }, deal: null, photos: [], redirect: "" }))
registerEndpoint("/api/item/posts", () => ok([]))
registerEndpoint("/api/item/kinds", () => ok(kinds))
let catalogue = [item]
let kinds = [kind]
registerEndpoint("/api/item/list", () => ok({ total: catalogue.length, items: catalogue }))
registerEndpoint("/api/admin/item/list", () => ok({ total: 1, items: [item] }))
registerEndpoint("/api/trade/mine", () => ok({ contracts: [contract], watching: [] }))
registerEndpoint("/api/auth/user/restriction", () => ok({ items: [], contact: "" }))
registerEndpoint("/api/admin/report/user", () =>
  ok({ reports: [], sanctions: [{ uid: 4, userUid: 2, adminUid: 1, adminName: "운영자", reportUid: 1, scope: 3, reason: "허위 매물", started: 1, ends: 0, revoked: 0, active: true }] }))
registerEndpoint("/api/admin/report/sanction", {
  method: "POST",
  handler: async (event) => {
    sent.push(await readBody(event))
    return ok(null)
  },
})

const view = (change: (value: BoardViewResult) => void = () => {}) => {
  const value = structuredClone(BOARD_VIEW_RESULT)
  Object.assign(value.config, { uid: 1, id: "market", name: "장터" })
  Object.assign(value.post, { uid: 7, title: "렌즈 &amp; 필터", content: "<p>본문</p>", writer })
  change(value)
  return value
}
const provideView = (value: BoardViewResult, isWriter = false) => {
  const noop = () => {}
  const context = {
    view: computed(() => value), config: computed(() => value.config), comments: computed(() => []),
    isAdmin: computed(() => false), isLoggedIn: computed(() => true), isWriter: computed(() => isWriter),
    isConfirmRemoveCommentDialog: ref(false), isConfirmRemovePostDialog: ref(false), isMovePostDialog: ref(false),
    commentTarget: computed(() => ({ reply: 0, remove: 0, modify: 0 })), content: computed(() => ""), imgIdx: ref(0),
    commentSecret: ref(false),
    commentRights: () => ({ own: false, modify: false, remove: false }), remove: noop, confirmRemovePost: noop, downloadFile: noop, setPostReaction: noop,
  }
  return { global: { stubs: { BoardComments: true }, provide: { [nuboViewKey as symbol]: context as unknown as NuboViewContext } } }
}

describe("commerce screens", () => {
  let warnings: string[]
  beforeEach(() => {
    warnings = []
    for (const level of ["warn", "error"] as const) {
      vi.spyOn(console, level).mockImplementation((...args) => void warnings.push(args.map(String).join(" ")))
    }
  })
  afterEach(() => {
    vi.restoreAllMocks()
    expect(warnings.filter((text) => !text.includes("<Suspense>") && !text.includes("접속 기록"))).toEqual([])
  })

  it("shows price, discount, affiliate notice, and escaped text on a deal", async () => {
    const wrapper = await mountSuspended(DealView, provideView(view((value) => {
      value.post.deal = {
        ...emptyDeal(), url: "https://shop.example/1", shop: "A &amp; B", price: 80, originalPrice: 100, currency: "USD",
        affiliate: true, coupon: "SAVE", checked: 1, closed: false, ended: false, discountRate: 20,
      }
    })))
    const text = wrapper.text()
    expect(text).not.toContain("(선택)")
    for (const part of ["렌즈 & 필터", "20%", "A & B에서 보기", "수수료를 받습니다"]) expect(text).toContain(part)
    expect(wrapper.get('a[href="https://shop.example/1"]').attributes("rel")).toContain("sponsored")
    wrapper.unmount()
  })

  it("offers seller tools only to the writer of a listing", async () => {
    const value = view()
    useTradeStore().setView({
      ...value,
      trade: { uid: 1, brand: "Acme", price: 12000, priceType: 1, currency: "KRW", productCondition: 1, location: "서울", shippingType: 2, status: 0, completed: 0 },
      watch: { count: 2, mine: false },
      seller: { completed: 3, ratings: [0, 1, 2] },
    } as TradeViewResult)
    const buyer = await mountSuspended(TradeView, provideView(value))
    expect(buyer.text()).toContain("12,000원")
    expect(buyer.text()).toContain("확인된 거래 3건")
    expect(buyer.text()).toContain("판매자와 대화")
    expect(buyer.text()).not.toContain("구매자 지정")
    buyer.unmount()

    const seller = await mountSuspended(TradeView, provideView(value, true))
    expect(seller.text()).toContain("구매자 지정")
    expect(seller.text()).not.toContain("판매자와 대화")
    seller.unmount()
  })

  it("asks only the chosen buyer to confirm a trade", async () => {
    const auth = useAuthStore()
    const before = auth.user.uid
    auth.user.uid = 3
    const wrapper = await mountSuspended(MyTrades)
    await vi.waitFor(() => expect(wrapper.text()).toContain("거래 완료 확인"))
    auth.user.uid = 2
    await flushPromises()
    expect(wrapper.text()).toContain("요청 취소")
    expect(wrapper.text()).not.toContain("거래 완료 확인")
    auth.user.uid = before
    wrapper.unmount()
  })

  it("gathers prices and details on the item page and list", async () => {
    const page = await mountSuspended(ItemPage, { route: "/item/acme-one" })
    for (const part of ["Acme One", "소개 <글>", "1kg", "1,500원", "공식 페이지"]) expect(page.text()).toContain(part)
    page.unmount()
    const list = await mountSuspended(ItemList, { route: "/item" })
    await vi.waitFor(() => expect(list.text()).toContain("Acme One"))
    list.unmount()
  })

  it("lists categories and items for administrators", async () => {
    const wrapper = await mountSuspended(AdminItem)
    await vi.waitFor(() => expect(wrapper.text()).toContain("Acme One"))
    expect(wrapper.text()).toContain("무게")
    expect(wrapper.get("details").attributes("open")).toBeUndefined()
    wrapper.unmount()
  })

  it("explains the next step when a category has no items", async () => {
    kinds = [{ ...kind, itemCount: 0 }]
    catalogue = []
    const admin = await mountSuspended(AdminItem)
    await vi.waitFor(() => expect(admin.text()).toContain("아직 아이템이 없어 검색되지 않습니다"))
    expect(admin.get("details").attributes("open")).toBeDefined()
    admin.unmount()

    const picker = await mountSuspended(ItemPicker)
    expect(picker.text()).toContain("아직 등록된 아이템이 없습니다")
    expect(picker.text()).toContain("새 아이템 등록 요청")
    picker.unmount()
    kinds = [kind]
    catalogue = [item]
    await useItemKinds().loadKinds(true)
  })

  it("suggests recent items before anything is typed", async () => {
    const picker = await mountSuspended(ItemPicker)
    await picker.get("#item-picker").trigger("focus")
    await vi.waitFor(() => expect(picker.text()).toContain("최근 아이템"))
    await picker.findAll("li button").find((button) => button.text().includes("Acme One"))!.trigger("click")
    expect(useEditorStore().linkedItems.map((linked) => linked.uid)).toEqual([5])
    useEditorStore().linkedItems = []
    picker.unmount()
  })

  it("restricts only the chosen features and shows who is affected", async () => {
    const report = {
      uid: 1, to: writer, from: { ...writer, uid: 3, name: "신고자" }, request: "입금 후 연락이 없어요", response: "", date: 1, solved: false,
      target: { type: 1, uid: 7, ownerUid: 2, boardId: "market", postUid: 7, status: 0, exists: true },
      reason: 2, snapshot: "<p>렌즈</p>", resolution: 0, targetCount: 2, userCount: 5,
    } as AdminReportItem
    const wrapper = await mountSuspended(ReportContext, { props: { report } })
    await vi.waitFor(() => expect(wrapper.text()).toContain("허위 매물"))
    for (const part of ["사기 의심", "이 내용 2건 · 이 회원 5건", "기한 없음"]) expect(wrapper.text()).toContain(part)
    await wrapper.findAll('[role="checkbox"]')[3]!.trigger("click")
    await wrapper.get("#sanction-reason").setValue("사기 신고 확인")
    await wrapper.get("form").trigger("submit")
    await vi.waitFor(() => expect(sent).toHaveLength(1))
    expect(sent[0]).toEqual({ userUid: 2, reportUid: 1, scopes: [3], days: 7, reason: "사기 신고 확인" })
    wrapper.unmount()
  })
})
