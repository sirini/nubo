import { describe, expect, it } from "vitest"
import { BOARD, BOARD_VIEW_RESULT, STATUS, type BoardViewResult } from "../../app/types/board"
import { editableDeal } from "../../app/types/deal"
import { NOTI_TRADE_PRICE, NOTI_TRADE_REQUEST, type NotificationItem } from "../../app/types/home"
import { resolveMessage, type MessageKey } from "../../app/locales"
import { apiErrorText } from "../../app/utils/apiError"
import { itemTitle } from "../../app/utils/item"
import { getNotificationTarget } from "../../app/utils/notification"
import { postSeo } from "../../app/utils/postSeo"
import { formatMoney, tradeFilterFromQuery, tradeFilterToQuery } from "../../app/utils/trade"

const ko = (key: MessageKey) => resolveMessage("ko", key)

describe("trade list filters", () => {
  it("round-trips valid conditions through the address", () => {
    const query = { open: "1", minPrice: "1000", maxPrice: "50000", condition: "0", shipping: "1", location: "서울", sort: "priceAsc" }
    expect(tradeFilterToQuery(tradeFilterFromQuery(query))).toEqual(query)
  })

  it("drops malformed conditions instead of sending them to the server", () => {
    const query = { open: "yes", minPrice: "-1", maxPrice: "1e9", condition: "9", shipping: "x", sort: "name", page: "3" }
    expect(tradeFilterToQuery(tradeFilterFromQuery(query))).toEqual({})
  })
})

describe("post search metadata", () => {
  const view = (change: (value: BoardViewResult) => void) => {
    const value = structuredClone(BOARD_VIEW_RESULT)
    value.config.id = "keyboard"
    value.config.type = BOARD.DEFAULT as BoardViewResult["config"]["type"]
    Object.assign(value.post, { uid: 7, title: "A &amp; B", content: "<p>첫 문단</p><p>둘째 &lt;문단&gt;</p>" })
    change(value)
    return postSeo(value, 7)
  }

  it("describes a public post in plain text", () => {
    expect(view(() => {})).toMatchObject({
      title: "A & B",
      description: "첫 문단 둘째 <문단>",
      path: "/board/keyboard/7",
    })
  })

  it("reveals nothing about secret, restricted, or failed posts", () => {
    expect(view((value) => (value.post.status = STATUS.SECRET as 2))).toBeNull()
    expect(view((value) => (value.config.level.view = 1))).toBeNull()
    expect(view((value) => (value.config.point.view = -5))).toBeNull()
    expect(view((value) => (value.post.uid = 0))).toBeNull()
  })
})

describe("commerce helpers", () => {
  it("translates known server errors and keeps unknown ones", () => {
    expect(apiErrorText("you have no permission to trade", ko)).toBe(ko("apiError.noTrade"))
    expect(apiErrorText("disk is full", ko)).toBe("disk is full")
    expect(apiErrorText("", ko)).toBe(ko("apiError.unknown"))
  })

  it("formats prices by currency and locale", () => {
    expect(formatMoney(12000, "KRW", "ko")).toBe("12,000원")
    expect(formatMoney(12.5, "USD", "en")).toBe("$12.50")
    expect(formatMoney(10, "??", "en")).toBe("10 ??")
  })

  it("does not repeat the brand and restores escaped names", () => {
    expect(itemTitle({ brand: "Acme", name: "acme One" })).toBe("acme One")
    expect(itemTitle({ brand: "R&amp;D", name: "Two" })).toBe("R&D Two")
  })

  it("restores escaped text when a deal is edited", () => {
    const form = editableDeal({
      ...editableDeal(),
      shop: "A &amp; B",
      coupon: "5&gt;3",
      checked: 1,
      closed: true,
      ended: true,
      discountRate: 0,
    })
    expect(form).toMatchObject({ shop: "A & B", coupon: "5>3" })
    expect(form).not.toHaveProperty("closed")
  })

  it("opens my trades for trade requests and the listing for price changes", () => {
    const item = { uid: 1, type: NOTI_TRADE_REQUEST, id: "market", postUid: 3, fromUser: { uid: 2 } }
    expect(getNotificationTarget(item as NotificationItem)).toBe("/trade")
    expect(getNotificationTarget({ ...item, type: NOTI_TRADE_PRICE } as NotificationItem)).toBe("/board/market/3")
  })
})
