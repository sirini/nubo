// 구매 게시판 글의 구매 정보
export type DealForm = {
  url: string
  shop: string
  price: number
  originalPrice: number
  currency: string
  coupon: string
  ends: number
  affiliate: boolean
  officialUrl: string
  previewTitle: string
  previewDescription: string
  previewImage: string
}

export type DealInfo = DealForm & {
  checked: number
  closed: boolean
  ended: boolean
  discountRate: number
}

// 제품 소개 페이지에서 가져온 후보값. 작성자가 확인하고 고친 뒤 등록한다.
export type LinkPreview = {
  url: string
  title: string
  description: string
  image: string
  siteName: string
  price: number
  currency: string
  originalPrice?: number
  affiliate?: boolean
}

export const DEAL_CURRENCIES = ["KRW", "USD", "EUR", "JPY", "CNY"] as const

export const emptyDeal = (): DealForm => ({
  url: "",
  shop: "",
  price: 0,
  originalPrice: 0,
  currency: "KRW",
  coupon: "",
  ends: 0,
  affiliate: false,
  officialUrl: "",
  previewTitle: "",
  previewDescription: "",
  previewImage: "",
})

// 저장된 구매 정보에서 고칠 수 있는 값만 꺼낸다. 서버가 저장할 때 바꾼 특수문자는 되돌린다.
export const editableDeal = (deal?: DealInfo): DealForm => {
  const form = emptyDeal()
  if (!deal) return form
  const plain = (text: string) =>
    text.replaceAll("&lt;", "<").replaceAll("&gt;", ">").replaceAll("&amp;", "&")
  return {
    url: deal.url,
    shop: plain(deal.shop),
    price: deal.price,
    originalPrice: deal.originalPrice,
    currency: deal.currency,
    coupon: plain(deal.coupon),
    ends: deal.ends,
    affiliate: deal.affiliate,
    officialUrl: deal.officialUrl,
    previewTitle: plain(deal.previewTitle),
    previewDescription: plain(deal.previewDescription),
    previewImage: deal.previewImage,
  }
}
