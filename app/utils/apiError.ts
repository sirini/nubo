import type { MessageKey } from "~/locales"

type Translate = (key: MessageKey, params?: Record<string, string | number>) => string

// GOAPI가 영어로 돌려주는 이유 가운데 회원이 직접 만나는 것만 화면 언어로 바꾼다.
const knownErrors: [string, MessageKey][] = [
  ["the same report is already waiting for review", "apiError.reportDuplicated"],
  ["too many reports in a short time", "apiError.reportLimited"],
  ["please describe the reason for the report", "apiError.reportReason"],
  ["the reported content is not available", "apiError.reportMissing"],
  ["you have no permission to report", "apiError.noReport"],
  ["too many messages in a short time", "apiError.chatLimited"],
  ["new members cannot add this many external links", "apiError.newLinks"],
  ["new members cannot start more conversations today", "apiError.newChats"],
  ["new members cannot add more listings today", "apiError.newTrades"],
  ["please wait a moment before posting again", "apiError.cooldown"],
  ["content contains a forbidden word", "apiError.forbiddenWord"],
  ["you have no permission to trade", "apiError.noTrade"],
  ["chat is unavailable because of a block relation", "apiError.blocked"],
  ["a buyer has already been selected for this listing", "apiError.buyerSelected"],
  ["a confirmed trade cannot be reopened", "apiError.tradeClosed"],
  ["select a member who has messaged you", "apiError.partnerOnly"],
  ["trade confirmation not found", "apiError.contractMissing"],
  ["the review period for this trade is over", "apiError.reviewOver"],
  ["you have already left a review for this trade", "apiError.reviewDone"],
  ["you cannot watch your own listing", "apiError.ownWatch"],
  ["this listing has been withdrawn", "apiError.withdrawn"],
  ["a purchase link and price are required", "apiError.dealRequired"],
  ["invalid purchase link", "apiError.dealUrl"],
  ["invalid official page address", "apiError.officialUrl"],
  ["invalid original price", "apiError.originalPrice"],
  ["invalid price", "apiError.price"],
  ["product information was not found on the page", "apiError.previewEmpty"],
  ["the address is not a public web page", "apiError.previewAddress"],
  ["the page could not be opened", "apiError.previewFailed"],
  ["too many redirects", "apiError.previewFailed"],
  ["too many page lookups in a short time", "apiError.previewLimited"],
  ["invalid member memo", "apiError.memoInvalid"],
  ["member for the memo not found", "apiError.memoTarget"],
  ["too many member memos", "apiError.memoLimit"],
  ["member memo could not be saved", "apiError.memoFailed"],
  ["affiliate links require a higher level", "apiError.affiliateLevel"],
  ["you can close your own deal instead", "apiError.ownDealReport"],
  ["this account cannot report an ended deal yet", "apiError.dealReportDenied"],
  ["this deal has already ended", "apiError.dealEnded"],
  ["invalid interest keywords", "apiError.keywordInvalid"],
  ["interest keywords could not be saved", "apiError.keywordFailed"],
  ["withdrawn member record not found", "apiError.withdrawnMissing"],
  ["no product information could be read", "apiError.aiNoProduct"],
  ["too many ai requests in a short time", "apiError.aiLimited"],
  ["too many item requests today", "apiError.itemLimited"],
  ["the same item already exists", "apiError.itemExists"],
  ["items still use this kind", "apiError.kindInUse"],
  ["item not found", "apiError.itemMissing"],
  ["too many items", "apiError.tooManyItems"],
]

// 알 수 없는 오류는 원인을 잃지 않도록 서버가 준 문장을 그대로 보여준다.
export const apiErrorText = (error: unknown, t: Translate): string => {
  const raw = error instanceof Error ? error.message : String(error ?? "")
  const found = knownErrors.find(([text]) => raw.includes(text))
  return found ? t(found[1]) : raw || t("apiError.unknown")
}
