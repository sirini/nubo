import type { MaybeRefOrGetter } from "vue"

export type PageSeo = {
  title: string
  description: string
  image: string
  path: string
  type: "article" | "website"
  // 글이면 검색 결과에 쓸 작성자와 날짜(ms)도 알린다.
  article?: { schema: "Article" | "DiscussionForumPosting"; author: string; published: number; modified: number }
  feed?: string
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

// 검색 엔진용 구조화 정보. 제목에 </script>가 들어 있어도 문서가 깨지지 않게 <를 바꾼다.
export const articleJsonLd = (seo: PageSeo, url: string, image: string, siteTitle: string): string => {
  const { article } = seo
  if (!article || !url) return ""
  const isoDate = (time: number) => new Date(time).toISOString()
  return JSON.stringify({
    "@context": "https://schema.org",
    "@type": article.schema,
    headline: seo.title,
    ...(article.schema === "DiscussionForumPosting" ? { text: seo.description } : { description: seo.description }),
    ...(image ? { image: [image] } : {}),
    url,
    mainEntityOfPage: url,
    datePublished: isoDate(article.published),
    ...(article.modified > article.published ? { dateModified: isoDate(article.modified) } : {}),
    author: { "@type": "Person", name: article.author },
    publisher: { "@type": "Organization", name: siteTitle },
  }).replaceAll("<", "\\u003c")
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
    link: () => [
      ...(url.value ? [{ rel: "canonical" as const, href: url.value }] : []),
      ...(seo.value?.feed
        ? [{ rel: "alternate" as const, type: "application/rss+xml" as const, title: seo.value.title, href: absolute(seo.value.feed) }]
        : []),
    ],
    script: () => {
      const jsonLd = seo.value ? articleJsonLd(seo.value, url.value, absolute(seo.value.image), siteTitle) : ""
      return jsonLd ? [{ key: "article", type: "application/ld+json", innerHTML: jsonLd }] : []
    },
  })
  useSeoMeta({
    description: () => seo.value?.description || undefined,
    ogType: () => (seo.value ? seo.value.type : undefined),
    ogSiteName: () => (seo.value ? siteTitle : undefined),
    ogTitle: () => seo.value?.title,
    ogDescription: () => seo.value?.description || undefined,
    ogUrl: () => url.value || undefined,
    ogImage: () => (seo.value ? absolute(seo.value.image) || undefined : undefined),
    articlePublishedTime: () =>
      seo.value?.article ? new Date(seo.value.article.published).toISOString() : undefined,
    twitterCard: () =>
      seo.value ? (seo.value.image ? "summary_large_image" : "summary") : undefined,
  })
}
