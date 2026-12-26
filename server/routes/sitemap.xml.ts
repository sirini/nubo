import { buildSitemap, siteOrigin, type SitemapSource } from "../utils/sitemap"

type Envelope<T> = { success: boolean; result: T }

// 검색 엔진이 새 글을 빨리 찾도록 공개된 주소를 모아 알린다. 비공개 게시판과 비밀글은 GOAPI가 빼고 준다.
export default defineCachedEventHandler(
  async (event) => {
    const config = useRuntimeConfig(event)
    const origin = siteOrigin(String(config.public.domain), String(config.app.baseURL || "/"))
    if (!origin) throw createError({ statusCode: 404 })

    const [pages, skins] = await Promise.all([
      $fetch<Envelope<SitemapSource>>(`${config.apiBaseInternal}/home/sitemap`, { timeout: 10000 }),
      $fetch<Envelope<{ home?: string }>>(`${config.apiBaseInternal}/skin/settings`, { timeout: 5000 }).catch(() => null),
    ])
    if (!pages.success) throw createError({ statusCode: 503 })

    const home = skins?.result?.home || config.public.skins.home
    setHeader(event, "content-type", "application/xml; charset=utf-8")
    return buildSitemap(origin, pages.result, (config.skinSitemaps as Record<string, string[]>)[home] || [])
  },
  { maxAge: 600, swr: false, getKey: () => "sitemap" },
)
