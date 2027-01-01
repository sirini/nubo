import type { Component } from "vue"
import { type ClassValue, clsx } from "clsx"
import { twMerge } from "tailwind-merge"

// for Tailwindcss
export const cn = (...inputs: ClassValue[]) => {
  return twMerge(clsx(inputs))
}

// 서버와 브라우저가 같은 날짜를 렌더링하도록 표시 시간대를 고정합니다.
const displayDateTime = new Intl.DateTimeFormat("en-US", {
  timeZone: "Asia/Seoul",
  year: "numeric",
  month: "2-digit",
  day: "2-digit",
  hour: "2-digit",
  minute: "2-digit",
  second: "2-digit",
  hourCycle: "h23",
})

// 한국은 1989년부터 줄곧 UTC+9다. 그 뒤의 시각은 더하기만으로 구한다. Intl은 목록 한 쪽에서도 꽤 느리다.
const FIXED_OFFSET_SINCE = Date.UTC(1989, 0, 1)
const FIXED_OFFSET = 9 * 60 * 60 * 1000

const dateParts = (timestamp: number) => {
  if (timestamp < FIXED_OFFSET_SINCE || timestamp > 253_402_300_799_999 - FIXED_OFFSET || !Number.isFinite(timestamp)) return intlDateParts(timestamp)
  const text = new Date(timestamp + FIXED_OFFSET).toISOString()
  return {
    year: text.slice(0, 4), month: text.slice(5, 7), day: text.slice(8, 10),
    hour: text.slice(11, 13), minute: text.slice(14, 16), second: text.slice(17, 19),
  }
}

const intlDateParts = (timestamp: number) =>
  Object.fromEntries(displayDateTime.formatToParts(timestamp).map(({ type, value }) => [type, value])) as
    Record<"year" | "month" | "day" | "hour" | "minute" | "second", string>

// 날짜만 출력하기
export const date = (timestamp: number, div: string = "-") => {
  const { year, month, day } = dateParts(timestamp)
  return `${year}${div}${month}${div}${day}`
}

// 날짜와 시간까지 모두 출력하기
export const dateFull = (timestamp: number, d1: string = "/", d2: string = ":") => {
  const { year, month, day, hour, minute, second } = dateParts(timestamp)
  return `${year.slice(2)}${d1}${month}${d1}${day} ${hour}${d2}${minute}${d2}${second}`
}

// 날짜와 분까지. 앞으로 올 시각을 알릴 때 쓴다.
export const dateMinute = (timestamp: number) => dateFull(timestamp).slice(0, -3)

// 큰 숫자는 K, M 단위를 뒤에 붙여서 표현
export const num = (big: number) => {
  if (big > 999999) {
    return (big / 1000000).toFixed(1) + "M"
  } else if (big > 999) {
    return (big / 1000).toFixed(1) + "K"
  } else {
    return big.toString()
  }
}

// HTML 태그 제거하기
export const stripTags = (html: string) => {
  if (!html.includes("<")) return html
  // 문단이나 줄이 바뀐 곳의 낱말이 붙지 않게 한 칸을 둔다.
  return html.replace(/<(?:br|\/(?:p|div|li|h[1-6]|t[dhr]|pre|blockquote|figure|figcaption|summary))\b[^>]*>/gi, " ").replace(/<[^>]*>?/gm, "").trim()
}

// HTML 특수문자들을 일반 문자로 변환해주기 (&amp;lt; --> <)
export const recoverChars = (text: string) => {
  if (!text.includes("&")) return text
  return text
    .replaceAll("&amp;", "&")
    .replaceAll("&lt;", "<")
    .replaceAll("&gt;", ">")
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#x27;|&#39;/g, "'")
}

// SSR 요청에서 실패 응답을 감안한 값 리턴
export const resp = <T>(data: T | undefined) => {
  return data || { success: false, error: "failed operation", result: null }
}

// 게시글 본문의 길이를 바탕으로 예상 읽기 시간을 분 단위로 반환
export const getReadingTime = (content: string, charPerMin: number = 500): number => {
  const plainText = stripTags(content)
  const charCount = plainText.trim().length
  const readingTime = Math.ceil(charCount / charPerMin)
  return readingTime > 0 ? readingTime : 1
}

// 목록용 t<8자리 hex> 썸네일 경로를 짝이 되는 본문용 f* 경로로 변환한다.
// 예전에 올린 파일(이름이 더 길다)은 두 이름이 서로 무관하므로 바꾸지 않고 작은 이미지를 그대로 쓴다.
export const getPreviewImage = (path: string): string => {
  return path.replace(/(\/upload\/thumbnails\/(?:[^/]+\/)*)t([0-9a-f]{8}\.(?:webp|avif))(?=$|[?#])/, "$1f$2")
}

export interface CoverImage {
  srcset?: string
  sizes?: string
  src: string
}

// 모든 사진에 가운데 크기(m<8자리>.webp)가 있는지. 사이트 전체에 같은 값이라 요청마다 나누지 않는다.
let mediumPhotos = false
export const useMediumPhotos = (ready: boolean) => {
  mediumPhotos = ready
}

// 목록에 놓는 사진. 준비된 크기(가로 512, 1024, 2048px)를 알려 브라우저가 화면에 필요한 것만 받게 한다.
// sizes에는 사진이 화면에서 차지하는 폭을 적는다. 크게 보여 주는 사진에는 getPreviewImage를 쓴다.
// Safari가 src를 먼저 받지 않도록 src를 마지막에 둔다.
export const coverImage = (path: string, sizes: string): CoverImage => {
  const large = getPreviewImage(path)
  if (large === path) return { src: path }
  const medium = mediumPhotos ? large.replace(/f([0-9a-f]{8}\.webp)(?=$|[?#])/, "m$1") : large
  return { srcset: `${path} 512w, ${medium === large ? "" : `${medium} 1024w, `}${large} 2048w`, sizes, src: large }
}

// 주어진 스킨 경로에서 스킨 폴더명들을 맵 형태로 반환
// 한 번 받은 스킨은 다시 받는 과정 없이 바로 그린다.
const skinComponents = new Map<string, Component>()
export const asyncSkinComponent = (path: string, loader: () => Promise<unknown>) => {
  let component = skinComponents.get(path)
  if (!component) {
    component = defineAsyncComponent(loader as () => Promise<{ default: Component }>)
    skinComponents.set(path, component)
  }
  return component
}

export const getSkin = (
  modules: Record<string, () => Promise<unknown>>,
  selSkinName: MaybeRefOrGetter<string>,
  defSkinName: string,
) => {
  const paths = Object.keys(modules)
  const find = (name: string) => paths.find((path) => path.split("/").at(-2) === name)

  return computed(() => {
    const path = find(toValue(selSkinName)) ?? find(defSkinName)
    const loader = path ? modules[path] : undefined
    return path && loader ? asyncSkinComponent(path, loader) : null
  })
}
