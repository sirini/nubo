import type { MaybeRefOrGetter } from "vue"

export type PageSeo = {
  title: string
  description: string
  image: string
  path: string
  type: "article" | "website"
}

const DESCRIPTION_LIMIT = 160

// 본문 HTML을 검색 결과와 링크 미리보기에 쓸 한 문단으로 줄인다.
export const summarizeHtml = (html: string, limit = DESCRIPTION_LIMIT): string => {
  const text = recoverChars(
    html
      .replace(/<(script|style)[\s\S]*?<\/\1>/gi, " ")
      .replace(/<[^>]*>/g, " ")
      .replaceAll("&nbsp;", " "),
  )
    .replace(/&quot;|&#34;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/\s+/g, " ")
    .trim()
  return text.length > limit ? `${text.slice(0, limit - 1).trimEnd()}…` : text
}

// 공개해도 되는 화면의 제목·설명·대표 이미지를 문서 머리에 넣는다. null이면 사이트 기본값을 쓴다.
export const usePageSeo = (source: MaybeRefOrGetter<PageSeo | null>) => {
  const config = useRuntimeConfig()
  const siteTitle = String(config.public.title)
  const origin = computed(() => {
    try {
      return new URL(String(config.public.domain)).origin
    } catch {
      return ""
    }
  })
  const base = computed(() => String(config.app.baseURL || "/").replace(/\/$/, ""))
  const seo = computed(() => toValue(source))
  const absolute = (path: string) => {
    if (!path || /^https?:\/\//i.test(path)) return path
    return origin.value ? `${origin.value}${path.startsWith("/") ? "" : "/"}${path}` : ""
  }
  const url = computed(() => (seo.value ? absolute(`${base.value}${seo.value.path}`) : ""))

  useHead({
    title: () => (seo.value ? `${seo.value.title} | ${siteTitle}` : siteTitle),
    link: () => (url.value ? [{ rel: "canonical", href: url.value }] : []),
  })
  useSeoMeta({
    description: () => seo.value?.description || undefined,
    ogType: () => (seo.value ? seo.value.type : undefined),
    ogSiteName: () => (seo.value ? siteTitle : undefined),
    ogTitle: () => seo.value?.title,
    ogDescription: () => seo.value?.description || undefined,
    ogUrl: () => url.value || undefined,
    ogImage: () => (seo.value ? absolute(seo.value.image) || undefined : undefined),
    twitterCard: () =>
      seo.value ? (seo.value.image ? "summary_large_image" : "summary") : undefined,
  })
}
