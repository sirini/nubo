import { buildSitemap, loadSitemap, siteOrigin } from "../utils/sitemap"

// 검색 엔진이 새 글을 빨리 찾도록 공개된 주소를 모아 알린다.
export default defineCachedEventHandler(
  async (event) => {
    const config = useRuntimeConfig(event)
    const origin = siteOrigin(String(config.public.domain), String(config.app.baseURL || "/"))
    if (!origin) throw createError({ statusCode: 404 })

    const { source, pages } = await loadSitemap(event)
    setHeader(event, "content-type", "application/xml; charset=utf-8")
    return buildSitemap(origin, source, pages.map((page) => page.path))
  },
  { maxAge: 600, swr: false, getKey: () => "sitemap" },
)
