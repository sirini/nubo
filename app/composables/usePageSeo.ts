import type { MaybeRefOrGetter } from "vue"
import { breadcrumbJsonLd, jsonLdText, siteInfo, siteJsonLd } from "../utils/siteSeo"

export type PageSeo = {
  title: string
  description: string
  image: string
  path: string
  type: "article" | "website"
  // 글이면 검색 결과에 쓸 작성자와 날짜(ms)도 알린다.
  article?: {
    schema: "Article" | "DiscussionForumPosting"
    author: string
    published: number
    modified: number
    comments?: number
    likes?: number
    tags?: string[]
  }
  feed?: string
  // 첫 화면과 이 화면 사이의 위치. 검색 결과에 주소 대신 보인다.
  parents?: { name: string; path: string }[]
}

const DESCRIPTION_LIMIT = 160
const OG_LOCALES: Record<string, string> = { ko: "ko_KR", en: "en_US" }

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

// 글의 구조화 정보
export const articleJsonLd = (seo: PageSeo, url: string, image: string, siteTitle: string): string => {
  const { article } = seo
  if (!article || !url) return ""
  const isoDate = (time: number) => new Date(time).toISOString()
  return jsonLdText({
    "@context": "https://schema.org",
    "@type": article.schema,
    headline: seo.title,
    ...(article.schema === "DiscussionForumPosting" ? { text: seo.description } : { description: seo.description }),
    ...(image ? { image: [image] } : {}),
    url,
    mainEntityOfPage: url,
    datePublished: isoDate(article.published),
    ...(article.modified > article.published ? { dateModified: isoDate(article.modified) } : {}),
    ...(article.tags?.length ? { keywords: article.tags.join(", ") } : {}),
    ...(article.comments ? { commentCount: article.comments } : {}),
    ...(article.likes
      ? { interactionStatistic: { "@type": "InteractionCounter", interactionType: "https://schema.org/LikeAction", userInteractionCount: article.likes } }
      : {}),
    author: { "@type": "Person", name: article.author },
    publisher: { "@type": "Organization", name: siteTitle },
  })
}

// 공개해도 되는 화면의 제목·설명·대표 이미지를 문서 머리에 넣는다. null이면 사이트 기본값을 쓴다.
export const usePageSeo = (source: MaybeRefOrGetter<PageSeo | null>) => {
  const config = useRuntimeConfig()
  const { localeDef } = useI18n()
  const site = siteInfo(config.public)
  const siteTitle = site.title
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
  const isHome = computed(() => seo.value?.path === "/")
  const url = computed(() => (seo.value ? absolute(`${base.value}${seo.value.path}`) : ""))

  // 첫 화면은 사이트 이름을 앞에, 다른 화면은 화면 제목을 앞에 둔다.
  const fullTitle = computed(() => {
    if (!seo.value || seo.value.title === siteTitle) return siteTitle
    return isHome.value ? `${siteTitle} | ${seo.value.title}` : `${seo.value.title} | ${siteTitle}`
  })
  const image = computed(() => (seo.value ? absolute(seo.value.image || site.image) : ""))

  useHead({
    title: () => fullTitle.value,
    link: () => [
      ...(url.value ? [{ rel: "canonical" as const, href: url.value }] : []),
      ...(seo.value?.feed
        ? [{ rel: "alternate" as const, type: "application/rss+xml" as const, title: seo.value.title, href: absolute(seo.value.feed) }]
        : []),
    ],
    script: () => {
      if (!seo.value || !url.value) return []
      const current = seo.value
      const home = absolute(`${base.value}/`)
      const article = articleJsonLd(current, url.value, absolute(current.image), siteTitle)
      const crumbs = [
        { name: siteTitle, url: home },
        ...(current.parents ?? []).map((parent) => ({ name: parent.name, url: absolute(`${base.value}${parent.path}`) })),
        { name: current.title, url: url.value },
      ]
      return [
        { key: "article", innerHTML: article },
        { key: "place", innerHTML: jsonLdText(isHome.value ? siteJsonLd(site, home, absolute(site.icon), localeDef.value.htmlLang) : breadcrumbJsonLd(crumbs)) },
      ]
        .filter((script) => script.innerHTML)
        .map((script) => ({ ...script, type: "application/ld+json" }))
    },
  })
  useSeoMeta({
    description: () => seo.value?.description || undefined,
    ogType: () => (seo.value ? seo.value.type : undefined),
    ogSiteName: () => (seo.value ? siteTitle : undefined),
    ogLocale: () => (seo.value ? OG_LOCALES[localeDef.value.htmlLang] : undefined),
    ogTitle: () => (isHome.value ? fullTitle.value : seo.value?.title),
    ogDescription: () => seo.value?.description || undefined,
    ogUrl: () => url.value || undefined,
    ogImage: () => image.value || undefined,
    articlePublishedTime: () =>
      seo.value?.article ? new Date(seo.value.article.published).toISOString() : undefined,
    twitterCard: () =>
      seo.value ? (image.value ? "summary_large_image" : "summary") : undefined,
  })
}
