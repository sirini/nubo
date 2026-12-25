import type { AiDealResult } from "~/types/ai"
import type { DealForm, LinkPreview } from "~/types/deal"
import { escapeAiHtml } from "~/utils/aiAssist"
import { fromLocalInput } from "~/utils/deal"

export type DealFilled =
  | "title" | "shop" | "price" | "originalPrice" | "coupon" | "ends" | "previewTitle"
  | "previewDescription" | "previewImage" | "affiliate" | "content" | "tags"

type Price = { price: number; originalPrice?: number; currency: string }

// 작성자가 이미 적은 값은 그대로 두고 빈 칸만 채운다. 채운 칸의 이름을 돌려준다.
const fillText = (
  deal: DealForm,
  values: Partial<Record<"shop" | "coupon" | "previewTitle" | "previewDescription" | "previewImage", string>>,
): DealFilled[] => {
  const limits = { shop: 100, coupon: 200, previewTitle: 300, previewDescription: 500, previewImage: 1000 }
  const filled: DealFilled[] = []
  for (const key of Object.keys(values) as (keyof typeof limits)[]) {
    const value = values[key]?.trim()
    if (!value || deal[key].trim()) continue
    // 주소는 잘라 쓰면 열리지 않으므로 너무 길면 넣지 않는다.
    if (key === "previewImage" && value.length > limits[key]) continue
    deal[key] = value.slice(0, limits[key])
    filled.push(key)
  }
  return filled
}

// 통화가 다른 두 금액이 섞이지 않게 판매가와 정가를 함께 다룬다.
export const fillPrice = (deal: DealForm, found: Price): DealFilled[] => {
  const filled: DealFilled[] = []
  if (!(found.price > 0)) return filled
  if (!(deal.price > 0) && !(deal.originalPrice > 0 && found.currency && found.currency !== deal.currency)) {
    deal.price = found.price
    if (found.currency) deal.currency = found.currency
    filled.push("price")
  }
  const original = found.originalPrice ?? 0
  if (
    !(deal.originalPrice > 0) && original > deal.price &&
    (!found.currency || found.currency === deal.currency)
  ) {
    deal.originalPrice = original
    filled.push("originalPrice")
  }
  return filled
}

// 서버가 추적용 값을 지운 주소로 바꾼다. 요청하는 동안 주소를 고쳤거나, 서버가 모르는 제휴 링크라면 그대로 둔다.
export const applyCleanLinks = (
  deal: DealForm,
  sent: { url: string; officialUrl: string },
  clean: { url?: string; officialUrl?: string; affiliate?: boolean },
): void => {
  if (clean.url && deal.url === sent.url && (!deal.affiliate || clean.affiliate)) deal.url = clean.url
  if (clean.officialUrl && deal.officialUrl === sent.officialUrl) deal.officialUrl = clean.officialUrl
}

const markAffiliate = (deal: DealForm, affiliate?: boolean): DealFilled[] => {
  if (!affiliate || deal.affiliate) return []
  deal.affiliate = true
  return ["affiliate"]
}

// 판매 페이지에서는 가격과 판매처를, 공식 페이지에서는 제품 소개를 가져온다.
export const fillFromPages = (
  deal: DealForm,
  shop: LinkPreview | null,
  official: LinkPreview | null,
): DealFilled[] => {
  const intro = official ?? shop
  const filled = [
    ...(shop ? fillPrice(deal, shop) : []),
    ...markAffiliate(deal, shop?.affiliate),
    ...fillText(deal, {
      shop: shop?.siteName,
      previewTitle: intro?.title,
      previewDescription: intro?.description,
      previewImage: intro?.image || shop?.image,
    }),
  ]
  // 공식 페이지의 가격은 판매가가 아니라 비교할 정가 후보로 쓴다.
  if (
    official && !(deal.originalPrice > 0) && official.price > deal.price && deal.price > 0 &&
    official.currency === deal.currency
  ) {
    deal.originalPrice = official.price
    filled.push("originalPrice")
  }
  return filled
}

export const fillFromAi = (deal: DealForm, found: AiDealResult): DealFilled[] => {
  const filled = [
    ...fillPrice(deal, found),
    ...markAffiliate(deal, found.affiliate),
    ...fillText(deal, {
      shop: found.shop,
      coupon: found.coupon,
      previewTitle: found.productName,
      previewDescription: found.description,
      previewImage: found.previewImage,
    }),
  ]
  const ends = fromLocalInput(found.ends)
  if (!deal.ends && ends > Date.now()) {
    deal.ends = ends
    filled.push("ends")
  }
  return filled
}

export const highlightsHtml = (highlights: string[]): string => {
  const items = highlights.map((text) => text.trim()).filter(Boolean)
  return items.length
    ? `<ul>${items.map((text) => `<li><p>${escapeAiHtml(text)}</p></li>`).join("")}</ul><p></p>`
    : ""
}

// 이미 적은 내용을 AI에게 알려 자료와 다른 점을 찾게 한다.
export const describeDeal = (deal: DealForm, items: { brand: string; name: string }[]): string =>
  [
    deal.shop && `Shop: ${deal.shop}`,
    deal.price > 0 && `Price: ${deal.price} ${deal.currency}`,
    deal.originalPrice > 0 && `Original price: ${deal.originalPrice} ${deal.currency}`,
    deal.coupon && `Coupon: ${deal.coupon}`,
    deal.previewTitle && `Product name: ${deal.previewTitle}`,
    deal.previewDescription && `Description: ${deal.previewDescription}`,
    items.length > 0 && `Linked product: ${items.map((item) => `${item.brand} ${item.name}`.trim()).join(", ")}`,
  ]
    .filter(Boolean)
    .join("\n")

// 화면 캡처를 글자가 읽히는 크기로 줄인다. 원본은 올리지 않는다.
export const shrinkScreenshot = async (file: File): Promise<string> => {
  const bitmap = await createImageBitmap(file)
  try {
    const { width, height } = bitmap
    const scale = Math.min(1, 4000 / Math.max(width, height), Math.sqrt(4_000_000 / (width * height)))
    const canvas = document.createElement("canvas")
    canvas.width = Math.max(1, Math.round(width * scale))
    canvas.height = Math.max(1, Math.round(height * scale))
    const context = canvas.getContext("2d")
    if (!context) throw new Error("canvas is not available")
    // 투명한 캡처가 검게 바뀌지 않게 흰 바탕을 먼저 칠한다.
    context.fillStyle = "#fff"
    context.fillRect(0, 0, canvas.width, canvas.height)
    context.drawImage(bitmap, 0, 0, canvas.width, canvas.height)
    return canvas.toDataURL("image/jpeg", 0.85)
  } finally {
    bitmap.close()
  }
}
