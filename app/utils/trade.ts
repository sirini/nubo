import type { LocationQuery } from "vue-router"
import type { MessageKey, SupportedLocale } from "~/locales"
import {
  TRADE_PRICE,
  type TradeFilter,
  type TradeInfo,
  type TradeProductCondition,
  type TradeShippingType,
  type TradeSort,
} from "~/types/trade"

export const tradeStatusKeys = [
  "trade.status0",
  "trade.status1",
  "trade.status2",
  "trade.status3",
] as const satisfies readonly MessageKey[]
export const tradeConditionKeys = [
  "trade.condition0",
  "trade.condition1",
  "trade.condition2",
  "trade.condition3",
  "trade.condition4",
] as const satisfies readonly MessageKey[]
export const tradeShippingKeys = [
  "trade.shipping0",
  "trade.shipping1",
  "trade.shipping2",
] as const satisfies readonly MessageKey[]
export const tradeRatingKeys = [
  "trade.rating1",
  "trade.rating2",
  "trade.rating3",
] as const satisfies readonly MessageKey[]

// 가격 표시. 서버와 브라우저 결과가 같도록 화면 언어를 직접 넘긴다.
export const formatMoney = (amount: number, currency: string, locale: SupportedLocale): string => {
  const language = locale === "ko" ? "ko-KR" : "en-US"
  if (currency === "KRW" && locale === "ko") return `${amount.toLocaleString(language)}원`
  try {
    return new Intl.NumberFormat(language, {
      style: "currency",
      currency: currency || "KRW",
      maximumFractionDigits: Number.isInteger(amount) ? 0 : 2,
    }).format(amount)
  } catch {
    return `${amount.toLocaleString(language)} ${currency}`
  }
}

export const tradePriceText = (
  trade: TradeInfo | undefined,
  t: (key: MessageKey) => string,
  locale: SupportedLocale,
): string => {
  if (!trade) return "-"
  if (trade.priceType === TRADE_PRICE.FREE) return t("trade.free")
  return formatMoney(trade.price, trade.currency, locale)
}

export const emptyTradeFilter = (): TradeFilter => ({
  open: false,
  minPrice: null,
  maxPrice: null,
  condition: null,
  shipping: null,
  location: "",
  sort: "",
})

const single = (value: LocationQuery[string] | undefined) =>
  (Array.isArray(value) ? value[0] : value) || ""

// 주소창에서 온 값이라 범위를 벗어난 조건은 버린다.
const whole = (value: LocationQuery[string] | undefined, max = Number.MAX_SAFE_INTEGER) => {
  const raw = single(value)
  if (!/^\d+$/.test(raw)) return null
  const parsed = Number(raw)
  return parsed <= max ? parsed : null
}

export const tradeFilterFromQuery = (query: LocationQuery): TradeFilter => {
  const sort = single(query.sort)
  return {
    open: single(query.open) === "1",
    minPrice: whole(query.minPrice),
    maxPrice: whole(query.maxPrice),
    condition: whole(query.condition, 4) as TradeProductCondition | null,
    shipping: whole(query.shipping, 2) as TradeShippingType | null,
    location: single(query.location).slice(0, 100),
    sort: (sort === "priceAsc" || sort === "priceDesc" ? sort : "") as TradeSort,
  }
}

export const tradeFilterToQuery = (filter: TradeFilter): Record<string, string> => {
  const query: Record<string, string> = {}
  if (filter.open) query.open = "1"
  if (filter.minPrice) query.minPrice = String(filter.minPrice)
  if (filter.maxPrice) query.maxPrice = String(filter.maxPrice)
  if (filter.condition !== null) query.condition = String(filter.condition)
  if (filter.shipping !== null) query.shipping = String(filter.shipping)
  if (filter.location.trim()) query.location = filter.location.trim()
  if (filter.sort) query.sort = filter.sort
  return query
}
