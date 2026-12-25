import type { DealInfo } from "~/types/deal"

const PRICE_CHECK_NOTICE = 1000 * 60 * 60 * 24 * 3

// 링크 문자열에서 판매처 이름 대신 보여줄 주소만 꺼낸다.
export const linkHost = (url: string): string => {
  try {
    return new URL(url).hostname.replace(/^www\./, "")
  } catch {
    return ""
  }
}

// 특가는 가격이 자주 바뀌므로 확인한 지 오래된 글에는 다시 확인하라는 안내를 붙인다.
export const needsPriceCheck = (deal: DealInfo, now: number): boolean =>
  !deal.ended && deal.checked > 0 && now - deal.checked > PRICE_CHECK_NOTICE

// datetime-local 입력은 시간대 정보가 없는 현재 기기 시각을 쓴다.
export const toLocalInput = (timestamp: number): string => {
  if (!timestamp) return ""
  const local = new Date(timestamp - new Date(timestamp).getTimezoneOffset() * 60_000)
  return local.toISOString().slice(0, 16)
}
export const fromLocalInput = (value: string): number => {
  const parsed = value ? new Date(value).getTime() : 0
  return Number.isFinite(parsed) ? parsed : 0
}
